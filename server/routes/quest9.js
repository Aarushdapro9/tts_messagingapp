import express from 'express';
import { Auth, Owner } from '../middleware/user.js';
import { getEconomicsStarterPaper, getQuest9, regenerateQuest9, resetEconomicsProgress, resetQuest9, saveEconomicsProgress, saveQuest9, updateQuest9Quest } from '../controllers/quest9.js';

const router = express.Router();
router.get('/', Auth, Owner, getQuest9);
router.get('/economics/starter-paper', Auth, Owner, getEconomicsStarterPaper);
router.post('/economics/progress', Auth, Owner, saveEconomicsProgress);
router.post('/economics/reset', Auth, Owner, resetEconomicsProgress);
router.put('/', Auth, Owner, saveQuest9);
router.patch('/quests/:questId', Auth, Owner, updateQuest9Quest);
router.post('/regenerate', Auth, Owner, regenerateQuest9);
router.post('/reset', Auth, Owner, resetQuest9);
export default router;
