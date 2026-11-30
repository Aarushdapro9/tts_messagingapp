import express from 'express';
import { Auth, Owner } from '../middleware/user.js';
import { getQuest9, regenerateQuest9, resetQuest9, saveQuest9, updateQuest9Quest } from '../controllers/quest9.js';

const router = express.Router();
router.get('/', Auth, Owner, getQuest9);
router.put('/', Auth, Owner, saveQuest9);
router.patch('/quests/:questId', Auth, Owner, updateQuest9Quest);
router.post('/regenerate', Auth, Owner, regenerateQuest9);
router.post('/reset', Auth, Owner, resetQuest9);
export default router;
