import express from 'express';
import { Auth, Owner } from '../middleware/user.js';
import { getEconomicsArchive, getEconomicsStarterPaper, getQuest9, regenerateQuest9, resetQuest9, saveQuest9, updateQuest9Quest, uploadEconomicsArchive } from '../controllers/quest9.js';

const router = express.Router();
const ownerBlobUpload = (req, res, next) => {
  if (req.body?.type === 'blob.upload-completed') return next();
  return Auth(req, res, () => Owner(req, res, next));
};
router.get('/', Auth, Owner, getQuest9);
router.get('/economics/starter-paper', Auth, Owner, getEconomicsStarterPaper);
router.get('/economics/archive', Auth, Owner, getEconomicsArchive);
router.post('/economics/archive/upload', ownerBlobUpload, uploadEconomicsArchive);
router.put('/', Auth, Owner, saveQuest9);
router.patch('/quests/:questId', Auth, Owner, updateQuest9Quest);
router.post('/regenerate', Auth, Owner, regenerateQuest9);
router.post('/reset', Auth, Owner, resetQuest9);
export default router;
