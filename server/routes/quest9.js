import express from 'express';
import { Auth, Owner } from '../middleware/user.js';
import { getEconomicsStarterPaper, getQuest9, getScienceCalculation, getScienceContent, getSmartSciencePlan, regenerateQuest9, resetEconomicsProgress, resetQuest9, resetScienceProgress, saveEconomicsProgress, saveQuest9, saveScienceProgress, updateQuest9Quest } from '../controllers/quest9.js';

const router = express.Router();
router.get('/', Auth, Owner, getQuest9);
router.get('/economics/starter-paper', Auth, Owner, getEconomicsStarterPaper);
router.post('/economics/progress', Auth, Owner, saveEconomicsProgress);
router.post('/economics/reset', Auth, Owner, resetEconomicsProgress);
router.get('/science/content', Auth, Owner, getScienceContent);
router.get('/science/calculations/:templateId', Auth, Owner, getScienceCalculation);
router.get('/science/smart-plan', Auth, Owner, getSmartSciencePlan);
router.post('/science/progress', Auth, Owner, saveScienceProgress);
router.post('/science/reset', Auth, Owner, resetScienceProgress);
router.put('/', Auth, Owner, saveQuest9);
router.patch('/quests/:questId', Auth, Owner, updateQuest9Quest);
router.post('/regenerate', Auth, Owner, regenerateQuest9);
router.post('/reset', Auth, Owner, resetQuest9);
export default router;
