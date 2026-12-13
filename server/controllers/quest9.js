import { getDatabase, updateDatabase } from '../storage/store.js';
import { calculateQuest9Summary, completeQuest, generateQuestState, regenerateFutureQuestPlan, validateQuestState } from '../services/quest9.js';

function ownerQuestState(database) {
  if (!database.quest9) database.quest9 = generateQuestState();
  else if ((database.quest9.planVersion || 1) < 4) database.quest9 = regenerateFutureQuestPlan(database.quest9, database.quest9.settings?.holidayStart === '2026-12-14' ? { holidayStart: '2026-12-13' } : {});
  return database.quest9;
}

export const getQuest9 = async (req, res) => {
  try {
    const database = await getDatabase();
    const needsPlanMigration = !database.quest9 || (database.quest9.planVersion || 1) < 4;
    const state = needsPlanMigration ? await updateDatabase((stored) => ownerQuestState(stored)) : database.quest9;
    return res.json({ state, summary: calculateQuest9Summary(state) });
  }
  catch (error) { return res.status(500).json({ message: 'Unable to load Quest 9.' }); }
};

export const saveQuest9 = async (req, res) => {
  try {
    const state = await updateDatabase((database) => {
      const next = validateQuestState(req.body.state); next.updatedAt = new Date().toISOString(); database.quest9 = next; return next;
    });
    return res.json({ state, summary: calculateQuest9Summary(state) });
  } catch (error) { return res.status(400).json({ message: error.message || 'Unable to save Quest 9.' }); }
};

export const updateQuest9Quest = async (req, res) => {
  try {
    const state = await updateDatabase((database) => { const current = ownerQuestState(database); completeQuest(current, req.params.questId, Boolean(req.body.completed)); return current; });
    return res.json({ state, summary: calculateQuest9Summary(state) });
  } catch (error) { return res.status(400).json({ message: error.message || 'Unable to update quest.' }); }
};

export const resetQuest9 = async (req, res) => {
  try { const state = await updateDatabase((database) => { database.quest9 = generateQuestState(); return database.quest9; }); return res.json({ state, summary: calculateQuest9Summary(state) }); }
  catch { return res.status(500).json({ message: 'Unable to reset Quest 9.' }); }
};

export const regenerateQuest9 = async (req, res) => {
  try {
    const state = await updateDatabase((database) => {
      database.quest9 = regenerateFutureQuestPlan(ownerQuestState(database), req.body.settings || {});
      return database.quest9;
    });
    return res.json({ state, summary: calculateQuest9Summary(state) });
  } catch (error) { return res.status(400).json({ message: error.message || 'Unable to regenerate future quests.' }); }
};
