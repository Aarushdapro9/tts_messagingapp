import express from 'express';
import { Auth, Owner } from '../middleware/user.js';
import { StudyFeature } from '../middleware/studyAccess.js';
import {
  getEconomicsStarterPaper,
  getQuest9,
  getScienceCalculation,
  getScienceContent,
  getSmartSciencePlan,
  regenerateQuest9,
  resetEconomicsProgress,
  resetQuest9,
  resetScienceProgress,
  saveEconomicsProgress,
  saveQuest9,
  saveScienceProgress,
  updateQuest9Quest,
} from '../controllers/quest9.js';

const router = express.Router();
router.get('/', Auth, Owner, getQuest9);
router.get(
  '/economics/starter-paper',
  Auth,
  StudyFeature('economics'),
  getEconomicsStarterPaper
);
router.post(
  '/economics/progress',
  Auth,
  StudyFeature('economics'),
  saveEconomicsProgress
);
router.post(
  '/economics/reset',
  Auth,
  StudyFeature('economics'),
  resetEconomicsProgress
);
router.get(
  '/science/content',
  Auth,
  StudyFeature('science'),
  getScienceContent
);
router.get(
  '/science/calculations/:templateId',
  Auth,
  StudyFeature('science'),
  getScienceCalculation
);
router.get(
  '/science/smart-plan',
  Auth,
  StudyFeature('science'),
  getSmartSciencePlan
);
router.post(
  '/science/progress',
  Auth,
  StudyFeature('science'),
  saveScienceProgress
);
router.post(
  '/science/reset',
  Auth,
  StudyFeature('science'),
  resetScienceProgress
);
router.put('/', Auth, Owner, saveQuest9);
router.patch('/quests/:questId', Auth, Owner, updateQuest9Quest);
router.post('/regenerate', Auth, Owner, regenerateQuest9);
router.post('/reset', Auth, Owner, resetQuest9);
export default router;
