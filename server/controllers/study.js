import { getDatabase, updateDatabase } from '../storage/store.js';
import { randomUUID } from 'crypto';
import { isOwnerEmail } from '../middleware/user.js';
import { AW4_MOCK_CURRICULUM, commitmentConflicts, createStudyPlatform, defaultStudentState, generateStudentPlan, membershipFor, publicMembership, requestStudyMembership, sanitiseStudentState, studyPlatform, validateCommitment } from '../services/studyPlatform.js';

const allowedReviewStates = new Set(['approved', 'rejected', 'suspended', 'revoked']);
const betaCapacity = (value) => Math.max(1, Math.min(50, Number.parseInt(value, 10) || 5));

function membershipOrThrow(platform, userId, email = '') {
  // The owner keeps a separate Study Platform state too, so the approval panel
  // remains reachable without changing the existing owner/admin workspace.
  if (isOwnerEmail(email)) return null;
  const membership = membershipFor(platform, userId);
  if (!membership) throw new Error('Request access to the Study Platform first.');
  if (membership.status !== 'approved') {
    const error = new Error(`Study Platform access is ${membership.status}.`);
    error.status = 403;
    throw error;
  }
  return membership;
}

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
    commitments: Array.isArray(state?.commitments) ? state.commitments.length : 0,
    tasksCompleted: Array.isArray(state?.tasks) ? state.tasks.filter((task) => task.completed).length : 0,
  };
}

export const getStudyStatus = async (req, res) => {
  try {
    const database = await getDatabase();
    const platform = studyPlatform(database);
    return res.json({
      owner: isOwnerEmail(req.rootUser.email),
      registrationOpen: platform.registrationOpen !== false,
      betaCapacity: betaCapacity(platform.betaCapacity),
      approvedCount: platform.memberships.filter((item) => item.status === 'approved').length,
      membership: isOwnerEmail(req.rootUser.email) ? { status: 'approved', owner: true } : publicMembership(membershipFor(platform, req.rootUserId)),
    });
  } catch (error) { return res.status(500).json({ message: error.message || 'Unable to load Study Platform status.' }); }
};

export const requestStudyAccess = async (req, res) => {
  try {
    const membership = await updateDatabase((database) => {
      const platform = studyPlatform(database);
      if (platform.registrationOpen === false && !isOwnerEmail(req.rootUser.email)) throw new Error('Study Platform applications are currently closed.');
      return requestStudyMembership(platform, req.rootUserId);
    });
    return res.status(201).json({ membership: publicMembership(membership) });
  } catch (error) { return res.status(400).json({ message: error.message || 'Unable to request access.' }); }
};

export const getStudyWorkspace = async (req, res) => {
  try {
    const database = await getDatabase();
    const platform = studyPlatform(database);
    membershipOrThrow(platform, req.rootUserId, req.rootUser.email);
    const state = platform.studentStates[req.rootUserId] || defaultStudentState();
    return res.json({ state, curriculum: platform.curriculum || AW4_MOCK_CURRICULUM, membership: publicMembership(membershipFor(platform, req.rootUserId)) });
  } catch (error) { return res.status(error.status || 400).json({ message: error.message || 'Unable to load your workspace.' }); }
};

export const saveStudyWorkspace = async (req, res) => {
  try {
    const state = await updateDatabase((database) => {
      const platform = studyPlatform(database);
      membershipOrThrow(platform, req.rootUserId, req.rootUser.email);
      const next = sanitiseStudentState(req.body.state || {});
      // Only units present in the school topic list may be scheduled.
      const subjects = new Set((platform.curriculum || AW4_MOCK_CURRICULUM).subjects.map((entry) => entry.subject));
      next.profile.subjects = (Array.isArray(next.profile.subjects) ? next.profile.subjects : []).filter((subject) => subjects.has(subject));
      platform.studentStates[req.rootUserId] = next;
      return next;
    });
    return res.json({ state });
  } catch (error) { return res.status(error.status || 400).json({ message: error.message || 'Unable to save your timetable.' }); }
};

export const addStudyCommitment = async (req, res) => {
  try {
    const state = await updateDatabase((database) => {
      const platform = studyPlatform(database); membershipOrThrow(platform, req.rootUserId, req.rootUser.email);
      const current = platform.studentStates[req.rootUserId] || defaultStudentState();
      const commitment = validateCommitment(req.body.commitment || {});
      const conflicts = commitmentConflicts(current, commitment);
      if (conflicts.length) throw new Error(`This overlaps ${conflicts[0].with} on ${conflicts[0].date}. Change a time, buffer, or recurrence first.`);
      current.commitments = [...current.commitments, commitment];
      const plan = generateStudentPlan(current, platform.curriculum || AW4_MOCK_CURRICULUM);
      current.tasks = plan.tasks; current.scheduleWarning = plan.warning; current.updatedAt = new Date().toISOString();
      platform.studentStates[req.rootUserId] = sanitiseStudentState(current); return platform.studentStates[req.rootUserId];
    });
    return res.status(201).json({ state });
  } catch (error) { return res.status(error.status || 400).json({ message: error.message || 'Unable to add commitment.' }); }
};

export const updateStudyCommitment = async (req, res) => {
  try {
    const state = await updateDatabase((database) => {
      const platform = studyPlatform(database); membershipOrThrow(platform, req.rootUserId, req.rootUser.email);
      const current = platform.studentStates[req.rootUserId] || defaultStudentState();
      const index = current.commitments.findIndex((item) => item.id === req.params.commitmentId);
      if (index < 0) throw new Error('Commitment not found.');
      const commitment = validateCommitment({ ...current.commitments[index], ...(req.body.commitment || {}) }, req.params.commitmentId);
      const withoutCurrent = { ...current, commitments: current.commitments.filter((item) => item.id !== commitment.id) };
      const conflicts = commitmentConflicts(withoutCurrent, commitment);
      if (conflicts.length) throw new Error(`This overlaps ${conflicts[0].with} on ${conflicts[0].date}.`);
      current.commitments[index] = commitment;
      const plan = generateStudentPlan(current, platform.curriculum || AW4_MOCK_CURRICULUM);
      current.tasks = plan.tasks; current.scheduleWarning = plan.warning;
      platform.studentStates[req.rootUserId] = sanitiseStudentState(current); return platform.studentStates[req.rootUserId];
    });
    return res.json({ state });
  } catch (error) { return res.status(error.status || 400).json({ message: error.message || 'Unable to update commitment.' }); }
};

export const deleteStudyCommitment = async (req, res) => {
  try {
    const state = await updateDatabase((database) => {
      const platform = studyPlatform(database); membershipOrThrow(platform, req.rootUserId, req.rootUser.email);
      const current = platform.studentStates[req.rootUserId] || defaultStudentState();
      current.commitments = current.commitments.filter((item) => item.id !== req.params.commitmentId);
      current.cancelledOccurrences = current.cancelledOccurrences.filter((item) => item.commitmentId !== req.params.commitmentId);
      const plan = generateStudentPlan(current, platform.curriculum || AW4_MOCK_CURRICULUM); current.tasks = plan.tasks; current.scheduleWarning = plan.warning;
      platform.studentStates[req.rootUserId] = sanitiseStudentState(current); return platform.studentStates[req.rootUserId];
    });
    return res.json({ state });
  } catch (error) { return res.status(error.status || 400).json({ message: error.message || 'Unable to delete commitment.' }); }
};

export const cancelStudyOccurrence = async (req, res) => {
  try {
    const date = String(req.body.date || ''); if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error('A valid occurrence date is required.');
    const state = await updateDatabase((database) => {
      const platform = studyPlatform(database); membershipOrThrow(platform, req.rootUserId, req.rootUser.email);
      const current = platform.studentStates[req.rootUserId] || defaultStudentState();
      if (!current.commitments.some((item) => item.id === req.params.commitmentId)) throw new Error('Commitment not found.');
      if (!current.cancelledOccurrences.some((item) => item.commitmentId === req.params.commitmentId && item.date === date)) current.cancelledOccurrences.push({ commitmentId: req.params.commitmentId, date });
      const plan = generateStudentPlan(current, platform.curriculum || AW4_MOCK_CURRICULUM); current.tasks = plan.tasks; current.scheduleWarning = plan.warning;
      platform.studentStates[req.rootUserId] = sanitiseStudentState(current); return platform.studentStates[req.rootUserId];
    });
    return res.json({ state });
  } catch (error) { return res.status(error.status || 400).json({ message: error.message || 'Unable to cancel this occurrence.' }); }
};

export const regenerateStudyTimetable = async (req, res) => {
  try {
    const state = await updateDatabase((database) => {
      const platform = studyPlatform(database); membershipOrThrow(platform, req.rootUserId, req.rootUser.email);
      const current = platform.studentStates[req.rootUserId] || defaultStudentState();
      const plan = generateStudentPlan(current, platform.curriculum || AW4_MOCK_CURRICULUM, req.body.from, 35);
      current.tasks = plan.tasks; current.scheduleWarning = plan.warning; current.updatedAt = new Date().toISOString();
      platform.studentStates[req.rootUserId] = sanitiseStudentState(current); return { ...platform.studentStates[req.rootUserId], scheduleWarning: plan.warning };
    });
    return res.json({ state });
  } catch (error) { return res.status(error.status || 400).json({ message: error.message || 'Unable to regenerate timetable.' }); }
};

export const listStudyStudents = async (req, res) => {
  try {
    const database = await getDatabase(); const platform = studyPlatform(database);
    return res.json({ registrationOpen: platform.registrationOpen !== false, betaCapacity: betaCapacity(platform.betaCapacity), approvedCount: platform.memberships.filter((item) => item.status === 'approved').length, students: platform.memberships.map((membership) => safeStudentSummary(database, membership)), feedback: platform.feedback.slice(-100).reverse() });
  } catch (error) { return res.status(500).json({ message: error.message || 'Unable to load Study Platform administration.' }); }
};

export const reviewStudyStudent = async (req, res) => {
  try {
    const status = String(req.body.status || ''); if (!allowedReviewStates.has(status)) throw new Error('Invalid access decision.');
    const updated = await updateDatabase((database) => {
      const platform = studyPlatform(database); const membership = membershipFor(platform, req.params.userId);
      if (!membership) throw new Error('Student application not found.');
      if (status === 'approved' && membership.status !== 'approved' && platform.memberships.filter((item) => item.status === 'approved').length >= betaCapacity(platform.betaCapacity)) throw new Error(`The private beta is full (${betaCapacity(platform.betaCapacity)} approved students).`);
      membership.status = status; membership.reviewedAt = new Date().toISOString(); membership.reviewerId = req.rootUserId; membership.rejectionReason = String(req.body.reason || '').trim().slice(0, 240);
      if (status === 'approved' && !platform.studentStates[membership.userId]) platform.studentStates[membership.userId] = defaultStudentState();
      platform.audit.push({ at: membership.reviewedAt, actorId: req.rootUserId, action: `membership:${status}`, targetId: membership.userId }); platform.audit = platform.audit.slice(-1000);
      return membership;
    });
    return res.json({ membership: publicMembership(updated) });
  } catch (error) { return res.status(400).json({ message: error.message || 'Unable to update student access.' }); }
};

export const setStudyRegistration = async (req, res) => {
  try {
    const registrationOpen = Boolean(req.body.registrationOpen); const capacity = betaCapacity(req.body.betaCapacity);
    await updateDatabase((database) => { const platform = studyPlatform(database); platform.registrationOpen = registrationOpen; platform.betaCapacity = capacity; return platform; });
    return res.json({ registrationOpen, betaCapacity: capacity });
  } catch (error) { return res.status(400).json({ message: error.message || 'Unable to update registrations.' }); }
};

export const submitStudyFeedback = async (req, res) => {
  try {
    const type = ['bug', 'suggestion'].includes(req.body.type) ? req.body.type : 'suggestion'; const message = String(req.body.message || '').trim().slice(0, 2000);
    if (message.length < 3) throw new Error('Please enter at least three characters.');
    const feedback = await updateDatabase((database) => { const platform = studyPlatform(database); membershipOrThrow(platform, req.rootUserId, req.rootUser.email); const entry = { id: randomUUID(), userId: req.rootUserId, type, message, createdAt: new Date().toISOString() }; platform.feedback.push(entry); platform.feedback = platform.feedback.slice(-500); return entry; });
    return res.status(201).json({ feedback: { id: feedback.id, type: feedback.type, createdAt: feedback.createdAt } });
  } catch (error) { return res.status(error.status || 400).json({ message: error.message || 'Unable to send feedback.' }); }
};
