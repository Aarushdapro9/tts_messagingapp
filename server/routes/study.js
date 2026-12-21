import express from 'express';
import { Auth, Owner } from '../middleware/user.js';
import { addStudyCommitment, cancelStudyOccurrence, deleteStudyCommitment, getStudyStatus, getStudyWorkspace, listStudyStudents, regenerateStudyTimetable, requestStudyAccess, reviewStudyStudent, saveStudyWorkspace, setStudyRegistration, submitStudyFeedback, updateStudyCommitment } from '../controllers/study.js';

const router = express.Router();

router.get('/status', Auth, getStudyStatus);
router.post('/applications', Auth, requestStudyAccess);
router.get('/workspace', Auth, getStudyWorkspace);
router.put('/workspace', Auth, saveStudyWorkspace);
router.post('/commitments', Auth, addStudyCommitment);
router.put('/commitments/:commitmentId', Auth, updateStudyCommitment);
router.delete('/commitments/:commitmentId', Auth, deleteStudyCommitment);
router.post('/commitments/:commitmentId/cancel-occurrence', Auth, cancelStudyOccurrence);
router.post('/regenerate', Auth, regenerateStudyTimetable);
router.post('/feedback', Auth, submitStudyFeedback);

router.get('/admin/students', Auth, Owner, listStudyStudents);
router.patch('/admin/students/:userId', Auth, Owner, reviewStudyStudent);
router.put('/admin/registration', Auth, Owner, setStudyRegistration);

export default router;
