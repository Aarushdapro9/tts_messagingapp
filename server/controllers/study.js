import { getDatabase, updateDatabase } from '../storage/store.js';
import { randomUUID } from 'crypto';
import { access } from 'node:fs/promises';
import { csPresentations, csPresentationPath } from '../services/csPresentations.js';
import { updateRecallCard, updateRecallRating } from '../services/csRecall.js';
import { CS_PACK_IDS } from '../services/csPackIds.js';
import { validateCsExam } from '../services/csExam.js';
import { isOwnerEmail } from '../middleware/user.js';
import { estimateHistoryAnswer, examinerQuestion } from '../services/aiExaminer.js';
import { configuredExaminerProviders, runExaminerWithFallback } from '../services/examinerProviders.js';
import {
  AW4_MOCK_CURRICULUM,
  DEFAULT_STUDY_PLANS,
  STUDY_ADMIN_ROLES,
  commitmentConflicts,
  commitmentOccurrences,
  defaultStudentState,
  entitlementFor,
  generateStudentPlan,
  membershipFor,
  membershipIsActive,
  publicMembership,
  requestStudyMembership,
  sanitiseStudentState,
  sanitiseHistorySession,
  sanitiseHistoryWorkshop,
  sanitiseHistoryMock,
  sanitiseHistoryPpq,
  sanitiseHistoryPpqAttempt,
  studyPlatform,
  validateCommitment,
} from '../services/studyPlatform.js';

const allowedReviewStates = new Set([
  'approved',
  'rejected',
  'suspended',
  'revoked',
]);
// Quest 9 is intentionally operating as a small private beta. Keep the
// server-side limit authoritative rather than trusting the owner UI alone.
const betaCapacity = (value) =>
  Math.max(5, Math.min(10, Number.parseInt(value, 10) || 5));
const allowedPlanIds = new Set(Object.keys(DEFAULT_STUDY_PLANS));
const allowedBillingModes = new Set(['test_disabled', 'test']);
const approvedMemberCount = (platform) =>
  platform.memberships.filter((membership) => membershipIsActive(membership))
    .length;

function publicPlans(platform) {
  return Object.values(platform.plans || {}).map(
    ({
      id,
      name,
      price,
      currency = 'SGD',
      interval,
      description,
      enabled,
      features,
    }) => ({
      id,
      name,
      price,
      currency,
      interval,
      description,
      enabled,
      features,
    })
  );
}

function membershipOrThrow(platform, userId, email = '') {
  // The owner keeps a separate Study Platform state too, so the approval panel
  // remains reachable without changing the existing owner/admin workspace.
  if (isOwnerEmail(email)) return null;
  if (platform.settings?.maintenanceMode) {
    const error = new Error(
      'The Study Platform is temporarily in maintenance mode.'
    );
    error.status = 503;
    throw error;
  }
  const membership = membershipFor(platform, userId);
  if (!membership)
    throw new Error('Request access to the Study Platform first.');
  if (!membershipIsActive(membership)) {
    const status =
      membership.status === 'approved' ? 'expired' : membership.status;
    const error = new Error(`Study Platform access is ${status}.`);
    error.status = 403;
    throw error;
  }
  return membership;
}

export const getCsPresentations = async (req, res) => {
  try {
    membershipOrThrow(studyPlatform(await getDatabase()), req.rootUserId, req.rootUser.email);
    return res.json({ presentations: csPresentations });
  } catch (error) { return res.status(error.status || 403).json({ message: error.message }); }
};

export const getCsPresentation = async (req, res) => {
  try {
    membershipOrThrow(studyPlatform(await getDatabase()), req.rootUserId, req.rootUser.email);
    const file = csPresentationPath(req.params.id);
    if (!file) return res.status(404).json({ message: 'Presentation not found.' });
    try { await access(file); } catch (_) { return res.status(503).json({ message: 'This presentation has not been provisioned on this server.' }); }
    res.set('Cache-Control', 'private, no-store');
    return res.type('application/pdf').sendFile(file);
  } catch (error) { return res.status(error.status || 403).json({ message: error.message }); }
};

export const getCsRecall = async (req, res) => {
  try {
    const platform = studyPlatform(await getDatabase());
    membershipOrThrow(platform, req.rootUserId, req.rootUser.email);
    return res.json({ cards: platform.csRecallProgress?.[req.rootUserId] || {} });
  } catch (error) { return res.status(error.status || 403).json({ message: error.message }); }
};

export const getCsExam = async (req, res) => {
  try {
    const platform = studyPlatform(await getDatabase());
    membershipOrThrow(platform, req.rootUserId, req.rootUser.email);
    res.set('Cache-Control', 'private, no-store');
    return res.json(platform.csExamProgress?.[req.rootUserId] || { revision: 0, active: null, history: [] });
  } catch (error) { return res.status(error.status || 403).json({ message: error.message }); }
};

export const saveCsExam = async (req, res) => {
  try {
    const session = validateCsExam(req.body.session);
    if (!Number.isSafeInteger(req.body.revision) || req.body.revision < 0) throw new Error('Invalid revision.');
    const result = await updateDatabase((database) => {
      const platform = studyPlatform(database);
      membershipOrThrow(platform, req.rootUserId, req.rootUser.email);
      platform.csExamProgress ||= {};
      const current = platform.csExamProgress[req.rootUserId] || { revision: 0, active: null, history: [] };
      if (current.revision !== req.body.revision) { const error = new Error('This exam changed on another device. Reload before editing.'); error.status = 409; throw error; }
      if (session.status === 'complete' && current.history.some((item) => item.id === session.id)) throw new Error('This session has already been submitted.');
      const history = session.status === 'complete' ? [session, ...current.history].slice(0, 20) : current.history;
      const next = { revision: current.revision + 1, active: session.status === 'active' ? session : null, history };
      platform.csExamProgress[req.rootUserId] = next;
      return next;
    });
    return res.json(result);
  } catch (error) { return res.status(error.status || 400).json({ message: error.message || 'Unable to save exam.' }); }
};

export const saveCsRecall = async (req, res) => {
  try {
    const id = String(req.params.id || '');
    const legacy = /^(0|[1-9]\d{0,2})$/.test(id) && Number(id) <= 168 && typeof req.body.remembered === 'boolean';
    const packCard = CS_PACK_IDS.has(id) && ['again', 'hard', 'good', 'easy'].includes(req.body.rating);
    if (!legacy && !packCard) return res.status(400).json({ message: 'Invalid flashcard review.' });
    const card = await updateDatabase((database) => {
      const platform = studyPlatform(database);
      membershipOrThrow(platform, req.rootUserId, req.rootUser.email);
      platform.csRecallProgress ||= {};
      platform.csRecallProgress[req.rootUserId] ||= {};
      const cards = platform.csRecallProgress[req.rootUserId];
      cards[id] = legacy ? updateRecallCard(cards[id], req.body.remembered) : updateRecallRating(cards[id], req.body.rating);
      return cards[id];
    });
    return res.json({ card });
  } catch (error) { return res.status(error.status || 400).json({ message: error.message }); }
};

function safeStudentSummary(database, membership) {
  const user = database.users.find((item) => item._id === membership.userId);
  const state = studyPlatform(database).studentStates[membership.userId];
  return {
    id: membership.userId,
    name: user?.name || 'Student',
    email: user?.email || '',
    status: membership.status,
    requestedAt: membership.requestedAt,
    reviewedAt: membership.reviewedAt || null,
    studyMinutes: Number(state?.progress?.studyMinutes || 0),
    commitments: Array.isArray(state?.commitments)
      ? state.commitments.length
      : 0,
    tasksCompleted: Array.isArray(state?.tasks)
      ? state.tasks.filter((task) => task.completed).length
      : 0,
    planId: membership.planId || 'free',
    role: membership.role || 'student',
    complimentary: Boolean(membership.complimentary),
    expiresAt: membership.expiresAt || null,
  };
}

export const getStudyPublic = async (_req, res) => {
  try {
    const database = await getDatabase();
    const platform = studyPlatform(database);
    return res.json({
      registrationOpen: platform.registrationOpen !== false,
      approvalRequired: platform.approvalRequired !== false,
      betaCapacity: betaCapacity(platform.betaCapacity),
      approvedCount: approvedMemberCount(platform),
      plans: publicPlans(platform).filter((plan) => plan.enabled),
      announcement: platform.settings.announcement || '',
      billingMode:
        platform.settings.billingMode === 'test' ? 'test' : 'disabled',
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message || 'Unable to load Study Platform information.',
    });
  }
};

export const getStudyStatus = async (req, res) => {
  try {
    const database = await getDatabase();
    const platform = studyPlatform(database);
    return res.json({
      owner: isOwnerEmail(req.rootUser.email),
      registrationOpen: platform.registrationOpen !== false,
      approvalRequired: platform.approvalRequired !== false,
      betaCapacity: betaCapacity(platform.betaCapacity),
      approvedCount: approvedMemberCount(platform),
      membership: isOwnerEmail(req.rootUser.email)
        ? {
            status: 'approved',
            owner: true,
            planId: 'owner',
            role: 'owner',
            features: entitlementFor(platform, null, true),
          }
        : publicMembership(membershipFor(platform, req.rootUserId), platform),
      plans: publicPlans(platform),
      announcement: platform.settings.announcement || '',
      billingMode: platform.settings.billingMode,
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message || 'Unable to load Study Platform status.',
    });
  }
};

export const requestStudyAccess = async (req, res) => {
  try {
    const result = await updateDatabase((database) => {
      const platform = studyPlatform(database);
      if (
        platform.registrationOpen === false &&
        !isOwnerEmail(req.rootUser.email)
      )
        throw new Error('Study Platform applications are currently closed.');
      const existing = membershipFor(platform, req.rootUserId);
      if (!existing && platform.approvalRequired === false &&
          approvedMemberCount(platform) >= betaCapacity(platform.betaCapacity))
        throw new Error(`The private beta is full (${betaCapacity(platform.betaCapacity)} approved students).`);
      const membership = requestStudyMembership(platform, req.rootUserId);
      if (!existing && platform.approvalRequired === false) {
        membership.status = 'approved';
        membership.reviewedAt = new Date().toISOString();
      }
      return { membership, platform };
    });
    return res.status(201).json({
      membership: publicMembership(result.membership, result.platform),
    });
  } catch (error) {
    return res
      .status(400)
      .json({ message: error.message || 'Unable to request access.' });
  }
};

export const getStudyWorkspace = async (req, res) => {
  try {
    const database = await getDatabase();
    const platform = studyPlatform(database);
    membershipOrThrow(platform, req.rootUserId, req.rootUser.email);
    const state =
      platform.studentStates[req.rootUserId] || defaultStudentState();
    // The owner’s existing Quest 9 science evidence predates the multi-student
    // platform. Surface it in the unified workspace without moving or exposing
    // that legacy owner data to anyone else.
    if (isOwnerEmail(req.rootUser.email) && database.quest9?.scienceProgress) {
      state.scienceProgress = database.quest9.scienceProgress;
    }
    if (
      isOwnerEmail(req.rootUser.email) &&
      database.quest9?.economicsPractice
    ) {
      state.economicsPractice = database.quest9.economicsPractice;
    }
    return res.json({
      state,
      curriculum: platform.curriculum || AW4_MOCK_CURRICULUM,
      membership: isOwnerEmail(req.rootUser.email)
        ? {
            status: 'approved',
            role: 'owner',
            features: entitlementFor(platform, null, true),
          }
        : publicMembership(membershipFor(platform, req.rootUserId), platform),
    });
  } catch (error) {
    return res
      .status(error.status || 400)
      .json({ message: error.message || 'Unable to load your workspace.' });
  }
};

export const saveStudyWorkspace = async (req, res) => {
  try {
    const state = await updateDatabase((database) => {
      const platform = studyPlatform(database);
      membershipOrThrow(platform, req.rootUserId, req.rootUser.email);
      const saved = platform.studentStates[req.rootUserId];
      if (saved?.updatedAt && (!req.body.state?.updatedAt || req.body.state.updatedAt !== saved.updatedAt)) {
        const error = new Error('Your study workspace changed on another device. Reload the page before saving again.');
        error.status = 409;
        throw error;
      }
      const next = sanitiseStudentState(req.body.state || {});
      // Only units present in the school topic list may be scheduled.
      const subjects = new Set(
        (platform.curriculum || AW4_MOCK_CURRICULUM).subjects.map(
          (entry) => entry.subject
        )
      );
      next.profile.subjects = (
        Array.isArray(next.profile.subjects) ? next.profile.subjects : []
      ).filter((subject) => subjects.has(subject));
      platform.studentStates[req.rootUserId] = next;
      return next;
    });
    return res.json({ state });
  } catch (error) {
    return res
      .status(error.status || 400)
      .json({ message: error.message || 'Unable to save your timetable.' });
  }
};

export const updateStudyTopicProgress = async (req, res) => {
  try {
    const unitId = String(req.params.unitId || '');
    const value = req.body.status;
    const state = await updateDatabase((database) => {
      const platform = studyPlatform(database);
      membershipOrThrow(platform, req.rootUserId, req.rootUser.email);
      const current =
        platform.studentStates[req.rootUserId] || defaultStudentState();
      const allowed = (platform.curriculum || AW4_MOCK_CURRICULUM).subjects
        .filter((entry) => current.profile.subjects.includes(entry.subject))
        .some((entry) => entry.units.some((unit) => unit.id === unitId));
      if (!allowed || !['unstarted', 'learning', 'review'].includes(value))
        throw new Error('Invalid topic or progress status.');
      current.revisionProgress ||= { topics: {} };
      current.revisionProgress.topics ||= {};
      current.revisionProgress.topics[unitId] = value;
      platform.studentStates[req.rootUserId] = sanitiseStudentState(current);
      return platform.studentStates[req.rootUserId];
    });
    return res.json({ state });
  } catch (error) {
    return res
      .status(error.status || 400)
      .json({ message: error.message || 'Unable to save topic progress.' });
  }
};

export const saveStudyHistorySession = async (req, res) => {
  try {
    const session = sanitiseHistorySession(req.body.session);
    if (!session) throw new Error('Invalid History practice session.');
    const state = await updateDatabase((database) => {
      const platform = studyPlatform(database);
      membershipOrThrow(platform, req.rootUserId, req.rootUser.email);
      const current = platform.studentStates[req.rootUserId] || defaultStudentState();
      if (!isOwnerEmail(req.rootUser.email) && !current.profile.subjects.includes('History')) throw new Error('Select History before saving practice.');
      current.revisionProgress ||= { topics: {} };
      const saved = current.revisionProgress.historySession;
      if ((saved?.revision || 0) !== session.revision) {
        const error = new Error('A newer History session was saved on another device. Reload to continue it.');
        error.status = 409;
        throw error;
      }
      current.revisionProgress.historySession = { ...session, revision: session.revision + 1 };
      platform.studentStates[req.rootUserId] = sanitiseStudentState(current);
      return platform.studentStates[req.rootUserId];
    });
    return res.json({ state });
  } catch (error) {
    return res.status(error.status || 400).json({ message: error.message || 'Unable to save History practice.' });
  }
};

export const saveStudyHistoryWorkshop = async (req, res) => {
  try {
    const draft = sanitiseHistoryWorkshop(req.body.workshop);
    if (!draft) throw new Error('Invalid History workshop draft.');
    const state = await updateDatabase((database) => {
      const platform = studyPlatform(database);
      membershipOrThrow(platform, req.rootUserId, req.rootUser.email);
      const current = platform.studentStates[req.rootUserId] || defaultStudentState();
      if (!current.profile.subjects.includes('History')) throw new Error('Select History before saving practice.');
      current.revisionProgress ||= { topics: {} };
      if ((current.revisionProgress.historyWorkshop?.revision || 0) !== draft.revision) {
        const error = new Error('A newer History workshop draft was saved on another device. Copy your changes before reloading.');
        error.status = 409;
        throw error;
      }
      current.revisionProgress.historyWorkshop = { ...draft, revision: draft.revision + 1 };
      platform.studentStates[req.rootUserId] = sanitiseStudentState(current);
      return platform.studentStates[req.rootUserId];
    });
    return res.json({ state });
  } catch (error) {
    return res.status(error.status || 400).json({ message: error.message || 'Unable to save History workshop.' });
  }
};

export const submitStudyHistoryPpq = async (req, res) => {
  try {
    const attempt=sanitiseHistoryPpqAttempt({...req.body.attempt,createdAt:Date.now()});
    if(!attempt) throw new Error('Enter a valid past-paper answer before submitting.');
    const state=await updateDatabase((database)=>{
      const platform=studyPlatform(database);
      membershipOrThrow(platform,req.rootUserId,req.rootUser.email);
      const current=platform.studentStates[req.rootUserId] || defaultStudentState();
      if(!current.profile.subjects.includes('History')) throw new Error('Select History before saving practice.');
      current.revisionProgress ||= {topics:{}};
      const attempts=current.revisionProgress.historyPpqAttempts || [];
      if(attempts.some((item)=>item.id===attempt.id)) {
        const existing=attempts.find((item)=>item.id===attempt.id);
        if(existing.questionId!==attempt.questionId || existing.answer!==attempt.answer || existing.mark!==attempt.mark) {const error=new Error('This submission identifier has already been used.');error.status=409;throw error;}
        return current;
      }
      if(attempts.length>=2000) throw new Error('Attempt history is full. Your existing answers are unchanged.');
      current.revisionProgress.historyPpqAttempts=[...attempts,attempt];
      platform.studentStates[req.rootUserId]=sanitiseStudentState(current);
      return platform.studentStates[req.rootUserId];
    });
    return res.json({state});
  } catch(error){return res.status(error.status || 400).json({message:error.message || 'Unable to submit past-paper answer.'});}
};

export const saveStudyHistoryPpq = async (req, res) => {
  try {
    const ppq=sanitiseHistoryPpq(req.body.ppq);
    if(!ppq) throw new Error('Invalid past-paper answer.');
    const state=await updateDatabase((database)=>{
      const platform=studyPlatform(database);
      membershipOrThrow(platform,req.rootUserId,req.rootUser.email);
      const current=platform.studentStates[req.rootUserId] || defaultStudentState();
      if(!current.profile.subjects.includes('History')) throw new Error('Select History before saving practice.');
      current.revisionProgress ||= {topics:{}};
      if((current.revisionProgress.historyPpq?.revision || 0)!==ppq.revision) {
        const error=new Error('A newer past-paper draft was saved on another device. Copy your changes before reloading.');error.status=409;throw error;
      }
      current.revisionProgress.historyPpq={...ppq,revision:ppq.revision+1};
      platform.studentStates[req.rootUserId]=sanitiseStudentState(current);
      return platform.studentStates[req.rootUserId];
    });
    return res.json({state});
  } catch(error) {return res.status(error.status || 400).json({message:error.message || 'Unable to save past-paper answer.'});}
};

export const markStudyHistoryAnswer = async (req, res) => {
  try {
    if (process.env.AI_EXAMINER_ENABLED !== 'true' || process.env.AI_EXAMINER_FREE_TIER_CONFIRMED !== 'true') {
      const error=new Error('Automatic marking is disabled. Self-marking remains available.');error.status=503;throw error;
    }
    // Blob and instance-local files do not provide a distributed atomic budget.
    if (process.env.VERCEL && !(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY)) {
      const error=new Error('Automatic marking requires a storage backend with atomic updates.');error.status=503;throw error;
    }
    const {questionId,answer,consent}=req.body || {};
    if (consent!==true) throw new Error('Consent to Cloudflare and Groq processing is required.');
    if (typeof answer!=='string' || !answer.trim() || answer.length>5000) throw new Error('Enter an answer of up to 5,000 characters.');
    examinerQuestion(questionId);
    const database=await getDatabase();
    const initial=studyPlatform(database);
    membershipOrThrow(initial,req.rootUserId,req.rootUser.email);
    if (!initial.settings.examiner.enabled) {const error=new Error('Automatic marking is disabled by the owner.');error.status=503;throw error;}
    if (!isOwnerEmail(req.rootUser.email) && !(initial.settings.examiner.allowedUsers || []).includes(req.rootUserId)) {const error=new Error('Automatic marking is not enabled for this account.');error.status=403;throw error;}
    const orders={'cloudflare-first':['cloudflare','groq'],'groq-first':['groq','cloudflare'],'cloudflare-only':['cloudflare'],'groq-only':['groq']};
    const order=orders[initial.settings.examiner.providers] || [];
    const reserve=async(name)=>{
      await updateDatabase((database)=>{
        const platform=studyPlatform(database);
        membershipOrThrow(platform,req.rootUserId,req.rootUser.email);
        const settings=platform.settings.examiner;
        if (!settings.enabled || !(orders[settings.providers] || []).includes(name)) {const error=new Error('Automatic marking is disabled or the provider is unavailable.');error.status=503;throw error;}
        if (!isOwnerEmail(req.rootUser.email) && !(settings.allowedUsers || []).includes(req.rootUserId)) {const error=new Error('Automatic marking is not enabled for this account.');error.status=403;throw error;}
        const state=platform.studentStates[req.rootUserId];
        const mock=state?.revisionProgress?.historyMock;
        if (!state?.profile?.subjects?.includes('History') || !mock?.submitted || mock.answers?.[questionId]!==answer) {
          const error=new Error('Save and submit your History mock answer before requesting feedback.');error.status=403;throw error;
        }
        if ((state.revisionProgress.historyAiAttempts || []).length>=200) {
          const error=new Error('AI feedback history is full. Your existing feedback is unchanged.');error.status=400;throw error;
        }
        const day=new Date().toISOString().slice(0,10);
        if (platform.examinerUsage?.day!==day) platform.examinerUsage={day,total:0,users:{}};
        const usage=platform.examinerUsage;
        if (usage.total>=settings.dailyLimit || (usage.users[req.rootUserId] || 0)>=settings.perStudent) {
          const error=new Error('The daily automatic-marking limit has been reached. Use self-marking or try tomorrow.');error.status=429;throw error;
        }
        usage.total+=1;
        usage.users[req.rootUserId]=(usage.users[req.rootUserId] || 0)+1;
      });
    };
    const result=await runExaminerWithFallback({providers:configuredExaminerProviders(),questionId,answer,consent,reserve,estimate:estimateHistoryAnswer,order});
    const attempt={id:randomUUID(),createdAt:Date.now(),questionId,answer,...result};
    const savedState=await updateDatabase((database)=>{
      const platform=studyPlatform(database);
      membershipOrThrow(platform,req.rootUserId,req.rootUser.email);
      if (!isOwnerEmail(req.rootUser.email) && !(platform.settings.examiner.allowedUsers || []).includes(req.rootUserId)) {const error=new Error('Automatic marking is not enabled for this account.');error.status=403;throw error;}
      const current=platform.studentStates[req.rootUserId];
      if (!current?.profile?.subjects?.includes('History')) {const error=new Error('Study access has changed.');error.status=403;throw error;}
      const history=current.revisionProgress.historyAiAttempts || [];
      if(history.length>=200) throw new Error('AI feedback history is full. Your existing feedback is unchanged.');
      current.revisionProgress.historyAiAttempts=[...history,attempt];
      platform.studentStates[req.rootUserId]=sanitiseStudentState(current);
      return platform.studentStates[req.rootUserId];
    });
    return res.json({ ...result, attempt, state:savedState, notice:'AI estimate, not an official examiner mark.' });
  } catch(error) {
    // Never return provider errors, secrets, or student answers.
    const safe=error.status===403 || error.status===429 || error.status===503 || /consent|answer|configured|disabled/i.test(error.message || '');
    return res.status(error.status===403?403:error.status===429?429:error.status===503?503:safe?400:503).json({message:safe?error.message:'Automatic marking is unavailable. Please use self-marking.'});
  }
};

export const saveStudyHistoryMock = async (req, res) => {
  try {
    const mock = sanitiseHistoryMock(req.body.mock);
    if (!mock) throw new Error('Invalid History mock session.');
    const state = await updateDatabase((database) => {
      const platform=studyPlatform(database);
      membershipOrThrow(platform,req.rootUserId,req.rootUser.email);
      const current=platform.studentStates[req.rootUserId] || defaultStudentState();
      if (!current.profile.subjects.includes('History')) throw new Error('Select History before saving practice.');
      current.revisionProgress ||= {topics:{}};
      if ((current.revisionProgress.historyMock?.revision || 0)!==mock.revision) {
        const error=new Error('A newer History mock was saved on another device. Copy your answers before reloading.'); error.status=409; throw error;
      }
      const previous=current.revisionProgress.historyMock;
      if (previous && (previous.startedAt!==mock.startedAt || previous.paper!==mock.paper)) {
        const archive=current.revisionProgress.historyMockArchive || [];
        if (archive.length>=100) throw new Error('History mock archive is full. Your existing attempts have not been changed.');
        current.revisionProgress.historyMockArchive=[...archive,previous];
      }
      current.revisionProgress.historyMock={...mock,revision:mock.revision+1};
      platform.studentStates[req.rootUserId]=sanitiseStudentState(current);
      return platform.studentStates[req.rootUserId];
    });
    return res.json({state});
  } catch(error) { return res.status(error.status || 400).json({message:error.message || 'Unable to save History mock.'}); }
};

export const addStudyExam = async (req, res) => {
  try {
    const state = await updateDatabase((database) => {
      const platform = studyPlatform(database);
      membershipOrThrow(platform, req.rootUserId, req.rootUser.email);
      const current =
        platform.studentStates[req.rootUserId] || defaultStudentState();
      const input = req.body.exam || {};
      if (
        !/^[a-z0-9-]{1,100}$/.test(input.id || '') ||
        !current.profile.subjects.includes(input.subject) ||
        !/^\d{4}-\d{2}-\d{2}$/.test(input.date || '') ||
        !/^([01]\d|2[0-3]):[0-5]\d$/.test(input.time || '') ||
        !Number.isInteger(input.duration) ||
        input.duration < 15 ||
        input.duration > 480
      )
        throw new Error('The exam details are invalid.');
      const parsedDate = new Date(`${input.date}T00:00:00Z`);
      if (!Number.isFinite(parsedDate.getTime()) || parsedDate.toISOString().slice(0, 10) !== input.date)
        throw new Error('The exam date is invalid.');
      if (current.exams.some((item) => item.id === input.id)) return current;
      const [hour, minute] = input.time.split(':').map(Number);
      const start = hour * 60 + minute;
      if (start + input.duration > 1440)
        throw new Error('The exam must end on the same day.');
      const protectedConflict = commitmentOccurrences(
        current,
        input.date,
        false
      ).find(
        (item) =>
          start < item.blockedEnd && start + input.duration > item.blockedStart
      );
      if (protectedConflict)
        throw new Error(
          `This exam overlaps protected ${protectedConflict.name}. Adjust that commitment first.`
        );
      const examConflict = current.exams.find((item) => {
        if (item.date !== input.date) return false;
        const [h, m] = item.time.split(':').map(Number);
        const otherStart = h * 60 + m;
        return (
          start < otherStart + (item.duration || 120) &&
          start + input.duration > otherStart
        );
      });
      if (examConflict)
        throw new Error(
          `This exam overlaps ${examConflict.subject} ${examConflict.paper || 'exam'}.`
        );
      const overlaps = (task) => {
        const [sh, sm] = task.start.split(':').map(Number);
        const [eh, em] = task.end.split(':').map(Number);
        return (
          task.date === input.date &&
          sh * 60 + sm < start + input.duration &&
          eh * 60 + em > start
        );
      };
      if (
        current.tasks.some(
          (task) =>
            !task.completed && (!task.generated || task.fixed) && overlaps(task)
        )
      )
        throw new Error(
          'This exam overlaps a fixed or manually scheduled session. Move that session first.'
        );
      const next = sanitiseStudentState({
        ...current,
        exams: [...current.exams, input],
      });
      const plan = generateStudentPlan(
        next,
        platform.curriculum || AW4_MOCK_CURRICULUM
      );
      next.tasks = plan.tasks;
      platform.studentStates[req.rootUserId] = sanitiseStudentState(next);
      return {
        ...platform.studentStates[req.rootUserId],
        scheduleWarning: plan.warning,
      };
    });
    return res.json({ state });
  } catch (error) {
    return res
      .status(error.status || 400)
      .json({ message: error.message || 'Unable to add exam.' });
  }
};

export const addStudyCommitment = async (req, res) => {
  try {
    const state = await updateDatabase((database) => {
      const platform = studyPlatform(database);
      membershipOrThrow(platform, req.rootUserId, req.rootUser.email);
      const current =
        platform.studentStates[req.rootUserId] || defaultStudentState();
      const commitment = validateCommitment(req.body.commitment || {});
      const conflicts = commitmentConflicts(current, commitment);
      if (conflicts.length)
        throw new Error(
          `This overlaps ${conflicts[0].with} on ${conflicts[0].date}. Change a time, buffer, or recurrence first.`
        );
      current.commitments = [...current.commitments, commitment];
      const plan = generateStudentPlan(
        current,
        platform.curriculum || AW4_MOCK_CURRICULUM
      );
      current.tasks = plan.tasks;
      current.scheduleWarning = plan.warning;
      platform.studentStates[req.rootUserId] = sanitiseStudentState(current);
      return platform.studentStates[req.rootUserId];
    });
    return res.status(201).json({ state });
  } catch (error) {
    return res
      .status(error.status || 400)
      .json({ message: error.message || 'Unable to add commitment.' });
  }
};

export const updateStudyCommitment = async (req, res) => {
  try {
    const state = await updateDatabase((database) => {
      const platform = studyPlatform(database);
      membershipOrThrow(platform, req.rootUserId, req.rootUser.email);
      const current =
        platform.studentStates[req.rootUserId] || defaultStudentState();
      const index = current.commitments.findIndex(
        (item) => item.id === req.params.commitmentId
      );
      if (index < 0) throw new Error('Commitment not found.');
      const commitment = validateCommitment(
        { ...current.commitments[index], ...(req.body.commitment || {}) },
        req.params.commitmentId
      );
      const withoutCurrent = {
        ...current,
        commitments: current.commitments.filter(
          (item) => item.id !== commitment.id
        ),
      };
      const conflicts = commitmentConflicts(withoutCurrent, commitment);
      if (conflicts.length)
        throw new Error(
          `This overlaps ${conflicts[0].with} on ${conflicts[0].date}.`
        );
      current.commitments[index] = commitment;
      const plan = generateStudentPlan(
        current,
        platform.curriculum || AW4_MOCK_CURRICULUM
      );
      current.tasks = plan.tasks;
      current.scheduleWarning = plan.warning;
      platform.studentStates[req.rootUserId] = sanitiseStudentState(current);
      return platform.studentStates[req.rootUserId];
    });
    return res.json({ state });
  } catch (error) {
    return res
      .status(error.status || 400)
      .json({ message: error.message || 'Unable to update commitment.' });
  }
};

export const deleteStudyCommitment = async (req, res) => {
  try {
    const state = await updateDatabase((database) => {
      const platform = studyPlatform(database);
      membershipOrThrow(platform, req.rootUserId, req.rootUser.email);
      const current =
        platform.studentStates[req.rootUserId] || defaultStudentState();
      current.commitments = current.commitments.filter(
        (item) => item.id !== req.params.commitmentId
      );
      current.cancelledOccurrences = current.cancelledOccurrences.filter(
        (item) => item.commitmentId !== req.params.commitmentId
      );
      const plan = generateStudentPlan(
        current,
        platform.curriculum || AW4_MOCK_CURRICULUM
      );
      current.tasks = plan.tasks;
      current.scheduleWarning = plan.warning;
      platform.studentStates[req.rootUserId] = sanitiseStudentState(current);
      return platform.studentStates[req.rootUserId];
    });
    return res.json({ state });
  } catch (error) {
    return res
      .status(error.status || 400)
      .json({ message: error.message || 'Unable to delete commitment.' });
  }
};

export const cancelStudyOccurrence = async (req, res) => {
  try {
    const date = String(req.body.date || '');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date))
      throw new Error('A valid occurrence date is required.');
    const state = await updateDatabase((database) => {
      const platform = studyPlatform(database);
      membershipOrThrow(platform, req.rootUserId, req.rootUser.email);
      const current =
        platform.studentStates[req.rootUserId] || defaultStudentState();
      if (
        !current.commitments.some((item) => item.id === req.params.commitmentId)
      )
        throw new Error('Commitment not found.');
      if (
        !current.cancelledOccurrences.some(
          (item) =>
            item.commitmentId === req.params.commitmentId && item.date === date
        )
      )
        current.cancelledOccurrences.push({
          commitmentId: req.params.commitmentId,
          date,
        });
      const plan = generateStudentPlan(
        current,
        platform.curriculum || AW4_MOCK_CURRICULUM
      );
      current.tasks = plan.tasks;
      current.scheduleWarning = plan.warning;
      platform.studentStates[req.rootUserId] = sanitiseStudentState(current);
      return platform.studentStates[req.rootUserId];
    });
    return res.json({ state });
  } catch (error) {
    return res
      .status(error.status || 400)
      .json({ message: error.message || 'Unable to cancel this occurrence.' });
  }
};

export const regenerateStudyTimetable = async (req, res) => {
  try {
    const state = await updateDatabase((database) => {
      const platform = studyPlatform(database);
      membershipOrThrow(platform, req.rootUserId, req.rootUser.email);
      const current =
        platform.studentStates[req.rootUserId] || defaultStudentState();
      const plan = generateStudentPlan(
        current,
        platform.curriculum || AW4_MOCK_CURRICULUM,
        req.body.from,
        35
      );
      current.tasks = plan.tasks;
      current.scheduleWarning = plan.warning;
      platform.studentStates[req.rootUserId] = sanitiseStudentState(current);
      return {
        ...platform.studentStates[req.rootUserId],
        scheduleWarning: plan.warning,
      };
    });
    return res.json({ state });
  } catch (error) {
    return res
      .status(error.status || 400)
      .json({ message: error.message || 'Unable to regenerate timetable.' });
  }
};

export const listStudyStudents = async (req, res) => {
  try {
    const database = await getDatabase();
    const platform = studyPlatform(database);
    return res.json({
      registrationOpen: platform.registrationOpen !== false,
      betaCapacity: betaCapacity(platform.betaCapacity),
      approvedCount: approvedMemberCount(platform),
      students: platform.memberships.map((membership) =>
        safeStudentSummary(database, membership)
      ),
      feedback: platform.feedback.slice(-100).reverse(),
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message || 'Unable to load Study Platform administration.',
    });
  }
};

export const getStudyAdminOverview = async (req, res) => {
  try {
    const database = await getDatabase();
    const platform = studyPlatform(database);
    const students = platform.memberships.map((membership) =>
      safeStudentSummary(database, membership)
    );
    const active = platform.memberships.filter((item) =>
      membershipIsActive(item)
    );
    const paid = active.filter((item) =>
      ['pro_monthly', 'pro_annual', 'lifetime'].includes(item.planId)
    );
    const actualTransactions = platform.transactions.filter(
      (item) => item.status === 'paid' && !item.test
    );
    const testTransactions = platform.transactions.filter(
      (item) => item.status === 'paid' && item.test
    );
    const role = req.studyRole || 'owner';
    const overview = {
      settings: {
        registrationOpen: platform.registrationOpen !== false,
        approvalRequired: platform.approvalRequired !== false,
        betaCapacity: betaCapacity(platform.betaCapacity),
        ...platform.settings,
      },
      plans: publicPlans(platform),
      students,
      feedback: platform.feedback.slice(-100).reverse(),
      audit: platform.audit.slice(-100).reverse(),
      metrics: {
        approvedStudents: active.length,
        pendingStudents: platform.memberships.filter(
          (item) => item.status === 'pending'
        ).length,
        activeSubscriptions: paid.length,
        totalRevenue: actualTransactions.reduce(
          (sum, item) => sum + Number(item.amount || 0),
          0
        ),
        transactions: actualTransactions.length,
        testTransactions: testTransactions.length,
      },
      role,
    };
    if (role === 'support_moderator')
      return res.json({
        role,
        feedback: overview.feedback,
        metrics: { pendingStudents: overview.metrics.pendingStudents },
      });
    if (role === 'content_manager')
      return res.json({
        role,
        plans: overview.plans,
        audit: overview.audit,
        metrics: { approvedStudents: overview.metrics.approvedStudents },
      });
    return res.json(overview);
  } catch (error) {
    return res.status(500).json({
      message: error.message || 'Unable to load Study Platform administration.',
    });
  }
};

export const updateStudyAdminSettings = async (req, res) => {
  try {
    const result = await updateDatabase((database) => {
      const platform = studyPlatform(database);
      const input = req.body || {};
      if (input.settings && typeof input.settings === 'object') {
        const current = platform.settings || {};
        const next = { ...current };
        if (Object.hasOwn(input.settings, 'maintenanceMode'))
          next.maintenanceMode = Boolean(input.settings.maintenanceMode);
        if (Object.hasOwn(input.settings, 'paidRegistration'))
          next.paidRegistration = Boolean(input.settings.paidRegistration);
        if (Object.hasOwn(input.settings, 'announcement'))
          next.announcement = String(input.settings.announcement || '')
            .trim()
            .slice(0, 600);
        if (Object.hasOwn(input.settings, 'examiner')) {
          const config=input.settings.examiner;
          if (!config || typeof config!=='object' || Array.isArray(config)) throw new Error('Invalid examiner settings.');
          const examiner={...current.examiner};
          if (Object.hasOwn(config,'enabled')) {if(typeof config.enabled!=='boolean')throw new Error('Invalid examiner availability.');examiner.enabled=config.enabled;}
          if (Object.hasOwn(config,'providers')) {if(!['cloudflare-first','groq-first','cloudflare-only','groq-only'].includes(config.providers))throw new Error('Invalid examiner provider.');examiner.providers=config.providers;}
          if (Object.hasOwn(config,'allowedUsers')) {
            if(!Array.isArray(config.allowedUsers) || config.allowedUsers.length>500 || config.allowedUsers.some(id=>typeof id!=='string' || !platform.memberships.some(member=>member.userId===id))) throw new Error('Invalid examiner account selection.');
            examiner.allowedUsers=[...new Set(config.allowedUsers)];
          }
          for(const [key,max] of [['dailyLimit',20],['perStudent',5]]) if(Object.hasOwn(config,key)) {
            if(!Number.isInteger(config[key]) || config[key]<1 || config[key]>max)throw new Error('Invalid examiner daily limit.');
            examiner[key]=config[key];
          }
          next.examiner=examiner;
        }
        if (
          Object.hasOwn(input.settings, 'billingMode') &&
          allowedBillingModes.has(input.settings.billingMode)
        )
          next.billingMode = input.settings.billingMode;
        if (
          Object.hasOwn(input.settings, 'featureFlags') &&
          input.settings.featureFlags &&
          typeof input.settings.featureFlags === 'object'
        )
          next.featureFlags = { ...input.settings.featureFlags };
        platform.settings = {
          ...next,
        };
      }
      if (input.plans && typeof input.plans === 'object')
        for (const [id, patch] of Object.entries(input.plans)) {
          if (!allowedPlanIds.has(id) || !patch || typeof patch !== 'object')
            continue;
          const base = platform.plans[id];
          platform.plans[id] = {
            ...base,
            name: String(patch.name || base.name).slice(0, 60),
            description: String(patch.description || base.description).slice(
              0,
              220
            ),
            enabled:
              patch.enabled !== undefined
                ? Boolean(patch.enabled)
                : base.enabled,
            features: { ...base.features, ...(patch.features || {}) },
          };
          if (id !== 'free')
            platform.plans[id].price = Math.max(
              0,
              Math.min(999, Number(patch.price ?? base.price))
            );
        }
      platform.audit.push({
        at: new Date().toISOString(),
        actorId: req.rootUserId,
        action: 'study:owner-settings',
      });
      platform.audit = platform.audit.slice(-1000);
      return { settings: platform.settings, plans: publicPlans(platform) };
    });
    return res.json(result);
  } catch (error) {
    return res.status(400).json({
      message: error.message || 'Unable to update Study Platform settings.',
    });
  }
};

export const grantStudyTestPlan = async (req, res) => {
  try {
    const userId = String(req.body?.userId || '');
    const planId = String(req.body?.planId || '');
    if (!userId || !allowedPlanIds.has(planId) || planId === 'free')
      throw new Error('Choose an approved student and a paid plan.');
    const result = await updateDatabase((database) => {
      const platform = studyPlatform(database);
      if (platform.settings.billingMode !== 'test')
        throw new Error('Enable test billing before granting a test plan.');
      const membership = membershipFor(platform, userId);
      if (!membership || membership.status !== 'approved')
        throw new Error('Only approved students can receive a test plan.');
      const plan = platform.plans[planId];
      if (!plan?.enabled)
        throw new Error('That plan is not currently available.');
      const now = new Date();
      const durationDays =
        plan.interval === 'year' ? 365 : plan.interval === 'month' ? 30 : null;
      membership.planId = planId;
      membership.complimentary = false;
      membership.expiresAt = durationDays
        ? new Date(now.getTime() + durationDays * 86400000)
            .toISOString()
            .slice(0, 10)
        : null;
      membership.subscription = {
        status: 'active',
        source: 'test',
        startedAt: now.toISOString(),
      };
      platform.transactions.push({
        id: randomUUID(),
        userId,
        planId,
        amount: Number(plan.price || 0),
        currency: plan.currency || 'SGD',
        status: 'paid',
        test: true,
        type: 'test_plan_grant',
        createdAt: now.toISOString(),
        actorId: req.rootUserId,
      });
      platform.transactions = platform.transactions.slice(-1000);
      platform.audit.push({
        at: now.toISOString(),
        actorId: req.rootUserId,
        action: `study:test-plan:${planId}`,
        targetId: userId,
      });
      platform.audit = platform.audit.slice(-1000);
      return {
        membership: publicMembership(membership, platform),
        transaction: {
          planId,
          status: 'paid',
          test: true,
        },
      };
    });
    return res.json(result);
  } catch (error) {
    return res.status(400).json({
      message: error.message || 'Unable to grant the test plan.',
    });
  }
};

export const reviewStudyStudent = async (req, res) => {
  try {
    const status = String(req.body.status || '');
    if (!allowedReviewStates.has(status))
      throw new Error('Invalid access decision.');
    if (
      req.studyRole !== 'owner' &&
      (req.body.planId ||
        req.body.role ||
        req.body.complimentary !== undefined ||
        req.body.expiresAt !== undefined)
    )
      throw new Error(
        'Only the owner can change plans, access periods, or administrative roles.'
      );
    const updated = await updateDatabase((database) => {
      const platform = studyPlatform(database);
      const membership = membershipFor(platform, req.params.userId);
      if (!membership) throw new Error('Student application not found.');
      if (
        status === 'approved' &&
        membership.status !== 'approved' &&
        approvedMemberCount(platform) >= betaCapacity(platform.betaCapacity)
      )
        throw new Error(
          `The private beta is full (${betaCapacity(platform.betaCapacity)} approved students).`
        );
      membership.status = status;
      membership.reviewedAt = new Date().toISOString();
      membership.reviewerId = req.rootUserId;
      membership.rejectionReason = String(req.body.reason || '')
        .trim()
        .slice(0, 240);
      if (allowedPlanIds.has(req.body.planId))
        membership.planId = req.body.planId;
      if (
        STUDY_ADMIN_ROLES.includes(req.body.role) &&
        req.body.role !== 'owner'
      )
        membership.role = req.body.role;
      if (typeof req.body.complimentary === 'boolean') {
        membership.complimentary = req.body.complimentary;
        membership.subscription = {
          status: req.body.complimentary
            ? 'active'
            : membership.subscription?.status || 'none',
          source: req.body.complimentary
            ? 'complimentary'
            : membership.subscription?.source || 'manual',
        };
      }
      if (
        req.body.expiresAt === null ||
        /^\d{4}-\d{2}-\d{2}$/.test(String(req.body.expiresAt || ''))
      )
        membership.expiresAt = req.body.expiresAt || null;
      if (status === 'approved' && !platform.studentStates[membership.userId])
        platform.studentStates[membership.userId] = defaultStudentState();
      platform.audit.push({
        at: membership.reviewedAt,
        actorId: req.rootUserId,
        action: `membership:${status}`,
        targetId: membership.userId,
      });
      platform.audit = platform.audit.slice(-1000);
      return membership;
    });
    const platform = studyPlatform(await getDatabase());
    return res.json({ membership: publicMembership(updated, platform) });
  } catch (error) {
    return res
      .status(400)
      .json({ message: error.message || 'Unable to update student access.' });
  }
};

export const setStudyRegistration = async (req, res) => {
  try {
    const result = await updateDatabase((database) => {
      const platform = studyPlatform(database);
      if (typeof req.body.registrationOpen === 'boolean') platform.registrationOpen = req.body.registrationOpen;
      if (typeof req.body.approvalRequired === 'boolean') platform.approvalRequired = req.body.approvalRequired;
      if (req.body.betaCapacity !== undefined) platform.betaCapacity = betaCapacity(req.body.betaCapacity);
      return { registrationOpen: platform.registrationOpen !== false, approvalRequired: platform.approvalRequired !== false, betaCapacity: betaCapacity(platform.betaCapacity) };
    });
    return res.json(result);
  } catch (error) {
    return res
      .status(400)
      .json({ message: error.message || 'Unable to update registrations.' });
  }
};

export const submitStudyFeedback = async (req, res) => {
  try {
    const type = ['bug', 'suggestion'].includes(req.body.type)
      ? req.body.type
      : 'suggestion';
    const message = String(req.body.message || '')
      .trim()
      .slice(0, 2000);
    if (message.length < 3)
      throw new Error('Please enter at least three characters.');
    const feedback = await updateDatabase((database) => {
      const platform = studyPlatform(database);
      membershipOrThrow(platform, req.rootUserId, req.rootUser.email);
      const entry = {
        id: randomUUID(),
        userId: req.rootUserId,
        type,
        message,
        createdAt: new Date().toISOString(),
      };
      platform.feedback.push(entry);
      platform.feedback = platform.feedback.slice(-500);
      return entry;
    });
    return res.status(201).json({
      feedback: {
        id: feedback.id,
        type: feedback.type,
        createdAt: feedback.createdAt,
      },
    });
  } catch (error) {
    return res
      .status(error.status || 400)
      .json({ message: error.message || 'Unable to send feedback.' });
  }
};
