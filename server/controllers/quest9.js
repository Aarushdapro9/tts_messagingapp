import { getDatabase, updateDatabase } from '../storage/store.js';
import {
  calculateQuest9Summary,
  completeQuest,
  generateQuestState,
  regenerateFutureQuestPlan,
  validateQuestState,
} from '../services/quest9.js';
import {
  CALCULATION_TEMPLATES,
  SCIENCE_CONTENT,
  defaultScienceProgress,
  mergeScienceProgress,
  smartSciencePlan,
  validateScienceContent,
} from '../services/scienceRevision.js';
import { isOwnerEmail } from '../middleware/user.js';
import {
  defaultStudentState,
  nextStudyUpdatedAt,
  studyPlatform,
} from '../services/studyPlatform.js';

const STARTER_PAPER = {
  year: '2024',
  session: 'May/June',
  variant: '11',
  topic: 'Uncategorised',
  title: 'Cambridge IGCSE Economics 0455/11 Paper 1, May/June 2024',
  attribution:
    '© Cambridge University Press & Assessment 2024. Accessed via Physics & Maths Tutor. Private, non-commercial educational use only.',
  questionUrl:
    'https://pmt.physicsandmathstutor.com/download/Economics/GCSE/Past-Papers/CIE/Paper-1/QP/June%202024%20%28v1%29%20QP.pdf',
  markSchemeUrl:
    'https://pmt.physicsandmathstutor.com/download/Economics/GCSE/Past-Papers/CIE/Paper-1/MS/June%202024%20%28v1%29%20MS.pdf',
};

async function downloadAuthorisedPdf(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(30_000) });
  if (!response.ok) throw new Error(`Source returned ${response.status}.`);
  const size = Number(response.headers.get('content-length') || 0);
  if (size > 3_000_000) throw new Error('Source PDF is unexpectedly large.');
  const content = Buffer.from(await response.arrayBuffer());
  if (
    content.length > 3_000_000 ||
    content.subarray(0, 4).toString() !== '%PDF'
  )
    throw new Error('Source did not return a valid PDF.');
  return content.toString('base64');
}

function ownerQuestState(database) {
  if (!database.quest9) database.quest9 = generateQuestState();
  else if ((database.quest9.planVersion || 1) < 6)
    database.quest9 = regenerateFutureQuestPlan(database.quest9, {
      holidayStart: '2026-12-13',
      intensity: 'intensive',
    });
  if (!database.quest9.scienceProgress)
    database.quest9.scienceProgress = defaultScienceProgress();
  return database.quest9;
}

// Science is available to entitled Study students, but its evidence and
// readiness records must never share the owner's Quest 9 state. The legacy
// owner workspace keeps its existing storage path; everyone else is scoped to
// their own approved Study Platform state.
function scienceProgressFor(database, req) {
  if (isOwnerEmail(req.rootUser?.email)) {
    const state = ownerQuestState(database);
    return { owner: true, progress: state.scienceProgress, state };
  }

  const platform = studyPlatform(database);
  const state = platform.studentStates[req.rootUserId] || defaultStudentState();
  state.scienceProgress = mergeScienceProgress(
    defaultScienceProgress(),
    state.scienceProgress || {}
  );
  platform.studentStates[req.rootUserId] = state;
  return { owner: false, progress: state.scienceProgress, state };
}

const economicsProgress = (value = {}) => ({
  attempts: Array.isArray(value.attempts) ? value.attempts : [],
  sessions: Array.isArray(value.sessions) ? value.sessions : [],
  dailyChallenges:
    value.dailyChallenges && typeof value.dailyChallenges === 'object'
      ? value.dailyChallenges
      : {},
});

function economicsProgressFor(database, req) {
  if (isOwnerEmail(req.rootUser?.email)) {
    const state = ownerQuestState(database);
    state.economicsPractice = economicsProgress(state.economicsPractice);
    return { owner: true, progress: state.economicsPractice, state };
  }

  const platform = studyPlatform(database);
  const state = platform.studentStates[req.rootUserId] || defaultStudentState();
  state.economicsPractice = economicsProgress(state.economicsPractice);
  platform.studentStates[req.rootUserId] = state;
  return { owner: false, progress: state.economicsPractice, state };
}

function mergeByIdentity(existing, incoming, prefix) {
  const items = new Map();
  [...existing, ...incoming].forEach((item) => {
    if (!item || typeof item !== 'object') return;
    const key =
      item.id ||
      `${prefix}:${item.questionSignature || item.questionId || ''}:${item.completedAt || item.date || ''}:${item.selected || ''}`;
    if (!items.has(key)) items.set(key, { ...item, id: item.id || key });
  });
  return [...items.values()].sort((a, b) =>
    String(a.completedAt || a.date || '').localeCompare(
      String(b.completedAt || b.date || '')
    )
  );
}

// Economics PDFs remain local to each device. Answer history belongs only to
// the current authenticated workspace; merging avoids one device erasing
// another device's completed attempts.
export const saveEconomicsProgress = async (req, res) => {
  try {
    const result = await updateDatabase((database) => {
      const scoped = economicsProgressFor(database, req);
      const existing = scoped.progress;
      const incoming = economicsProgress(req.body.progress);
      const attempts = mergeByIdentity(
        existing.attempts,
        incoming.attempts,
        'attempt'
      ).slice(-3000);
      const sessions = mergeByIdentity(
        existing.sessions,
        incoming.sessions,
        'session'
      ).slice(-250);
      const dailyChallenges = attempts.reduce((totals, attempt) => {
        const date = String(attempt.completedAt || attempt.date || '').slice(
          0,
          10
        );
        if (date) totals[date] = (totals[date] || 0) + 1;
        return totals;
      }, {});
      scoped.state.economicsPractice = { attempts, sessions, dailyChallenges };
      const transaction = req.body.transaction;
      if (
        scoped.owner &&
        transaction?.id &&
        Number.isFinite(Number(transaction.amount))
      ) {
        scoped.state.xpTransactions = mergeByIdentity(
          scoped.state.xpTransactions || [],
          [transaction],
          'xp'
        ).slice(-3000);
      }
      scoped.state.updatedAt = scoped.owner ? new Date().toISOString() : nextStudyUpdatedAt(scoped.state.updatedAt);
      return { owner: scoped.owner, state: scoped.state };
    });
    return res.json(
      result.owner
        ? { state: result.state, summary: calculateQuest9Summary(result.state) }
        : { state: result.state }
    );
  } catch (error) {
    return res
      .status(400)
      .json({ message: error.message || 'Unable to sync Economics progress.' });
  }
};

export const resetEconomicsProgress = async (req, res) => {
  try {
    const result = await updateDatabase((database) => {
      const scoped = economicsProgressFor(database, req);
      scoped.state.economicsPractice = {
        attempts: [],
        sessions: [],
        dailyChallenges: {},
      };
      if (scoped.owner)
        scoped.state.xpTransactions = (
          scoped.state.xpTransactions || []
        ).filter((item) => !String(item.id || '').startsWith('economics:'));
      scoped.state.updatedAt = scoped.owner ? new Date().toISOString() : nextStudyUpdatedAt(scoped.state.updatedAt);
      return { owner: scoped.owner, state: scoped.state };
    });
    return res.json(
      result.owner
        ? { state: result.state, summary: calculateQuest9Summary(result.state) }
        : { state: result.state }
    );
  } catch (error) {
    return res.status(400).json({
      message: error.message || 'Unable to reset Economics progress.',
    });
  }
};

// The content is original structured revision data. Source PDFs never enter
// this response, database or client bundle and ownership is enforced here.
export const getScienceContent = async (req, res) => {
  try {
    validateScienceContent();
    res.set('Cache-Control', 'private, max-age=3600');
    return res.json({ content: SCIENCE_CONTENT });
  } catch (error) {
    return res.status(500).json({
      message: error.message || 'Unable to load Science Revision Centre.',
    });
  }
};

export const getScienceCalculation = async (req, res) => {
  try {
    const template = CALCULATION_TEMPLATES.find(
      (item) => item.id === req.params.templateId
    );
    if (!template)
      return res
        .status(404)
        .json({ message: 'Calculation template not found.' });
    const seed = Math.max(
      1,
      Math.min(10_000, Number(req.query.seed) || Math.floor(Date.now() / 1000))
    );
    const { generate, ...metadata } = template;
    return res.json({ calculation: { ...metadata, ...generate(seed), seed } });
  } catch (error) {
    return res.status(400).json({
      message: error.message || 'Unable to make this calculation drill.',
    });
  }
};

export const getSmartSciencePlan = async (req, res) => {
  try {
    const database = await getDatabase();
    const scoped = scienceProgressFor(database, req);
    const minutes = Math.max(15, Math.min(60, Number(req.query.minutes) || 30));
    const award = req.query.award === 'triple' ? 'triple' : 'double';
    return res.json({
      plan: smartSciencePlan(scoped.progress, minutes, award),
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message || 'Unable to create a Smart Revision plan.',
    });
  }
};

export const saveScienceProgress = async (req, res) => {
  try {
    const result = await updateDatabase((database) => {
      const scoped = scienceProgressFor(database, req);
      scoped.state.scienceProgress = mergeScienceProgress(
        scoped.progress,
        req.body.progress
      );
      // Science readiness is evidence-based, not XP-based. Never accept a
      // client-supplied score transaction here: it would be forgeable and could
      // make repeated sync requests alter unrelated Quest 9 progress.
      scoped.state.updatedAt = scoped.owner ? new Date().toISOString() : nextStudyUpdatedAt(scoped.state.updatedAt);
      return scoped.owner
        ? { owner: true, state: scoped.state }
        : { owner: false, state: scoped.state };
    });
    return res.json(
      result.owner
        ? { state: result.state, summary: calculateQuest9Summary(result.state) }
        : { state: result.state }
    );
  } catch (error) {
    return res.status(400).json({
      message: error.message || 'Unable to sync Science Revision progress.',
    });
  }
};

export const resetScienceProgress = async (req, res) => {
  try {
    const result = await updateDatabase((database) => {
      const scoped = scienceProgressFor(database, req);
      scoped.state.scienceProgress = defaultScienceProgress();
      scoped.state.updatedAt = scoped.owner ? new Date().toISOString() : nextStudyUpdatedAt(scoped.state.updatedAt);
      return { owner: scoped.owner, state: scoped.state };
    });
    return res.json(
      result.owner
        ? { state: result.state, summary: calculateQuest9Summary(result.state) }
        : { state: result.state }
    );
  } catch (error) {
    return res.status(400).json({
      message: error.message || 'Unable to reset Science Revision progress.',
    });
  }
};

export const getQuest9 = async (req, res) => {
  try {
    const database = await getDatabase();
    const needsPlanMigration =
      !database.quest9 || (database.quest9.planVersion || 1) < 6;
    const state = needsPlanMigration
      ? await updateDatabase((stored) => ownerQuestState(stored))
      : database.quest9;
    return res.json({ state, summary: calculateQuest9Summary(state) });
  } catch (error) {
    return res.status(500).json({ message: 'Unable to load Quest 9.' });
  }
};

export const saveQuest9 = async (req, res) => {
  try {
    const state = await updateDatabase((database) => {
      const next = validateQuestState(req.body.state);
      next.updatedAt = new Date().toISOString();
      database.quest9 = next;
      return next;
    });
    return res.json({ state, summary: calculateQuest9Summary(state) });
  } catch (error) {
    return res
      .status(400)
      .json({ message: error.message || 'Unable to save Quest 9.' });
  }
};

export const updateQuest9Quest = async (req, res) => {
  try {
    const state = await updateDatabase((database) => {
      const current = ownerQuestState(database);
      completeQuest(current, req.params.questId, Boolean(req.body.completed));
      return current;
    });
    return res.json({ state, summary: calculateQuest9Summary(state) });
  } catch (error) {
    return res
      .status(400)
      .json({ message: error.message || 'Unable to update quest.' });
  }
};

export const resetQuest9 = async (req, res) => {
  try {
    const state = await updateDatabase((database) => {
      database.quest9 = generateQuestState();
      return database.quest9;
    });
    return res.json({ state, summary: calculateQuest9Summary(state) });
  } catch {
    return res.status(500).json({ message: 'Unable to reset Quest 9.' });
  }
};

export const regenerateQuest9 = async (req, res) => {
  try {
    const state = await updateDatabase((database) => {
      database.quest9 = regenerateFutureQuestPlan(
        ownerQuestState(database),
        req.body.settings || {}
      );
      return database.quest9;
    });
    return res.json({ state, summary: calculateQuest9Summary(state) });
  } catch (error) {
    return res.status(400).json({
      message: error.message || 'Unable to regenerate future quests.',
    });
  }
};

// This endpoint only relays an explicitly authorised starter pair at the
// owner's request. The client stores the files in IndexedDB; the server does
// not persist paper content or issue background requests.
export const getEconomicsStarterPaper = async (req, res) => {
  try {
    const [questionPdf, markSchemePdf] = await Promise.all([
      downloadAuthorisedPdf(STARTER_PAPER.questionUrl),
      downloadAuthorisedPdf(STARTER_PAPER.markSchemeUrl),
    ]);
    res.set('Cache-Control', 'private, max-age=3600');
    return res.json({ metadata: STARTER_PAPER, questionPdf, markSchemePdf });
  } catch (error) {
    return res.status(502).json({
      message:
        error.message || 'Unable to retrieve the authorised starter paper.',
    });
  }
};
