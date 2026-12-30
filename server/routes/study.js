import express from 'express';
import { Auth } from '../middleware/user.js';
import { StudyOwner, StudyRole } from '../middleware/studyAccess.js';
import {
  addStudyCommitment,
  addStudyExam,
  cancelStudyOccurrence,
  deleteStudyCommitment,
  getStudyAdminOverview,
  getStudyPublic,
  getStudyStatus,
  getStudyWorkspace,
  getCsPresentations,
  getCsPresentation,
  getCsRecall,
  saveCsRecall,
  getCsExam,
  saveCsExam,
  grantStudyTestPlan,
  listStudyStudents,
  regenerateStudyTimetable,
  requestStudyAccess,
  reviewStudyStudent,
  saveStudyWorkspace,
  saveStudyHistorySession,
  saveStudyHistoryWorkshop,
  saveStudyHistoryMock,
  saveStudyHistoryPpq,
  submitStudyHistoryPpq,
  markStudyHistoryAnswer,
  setStudyRegistration,
  submitStudyFeedback,
  updateStudyAdminSettings,
  updateStudyCommitment,
  updateStudyTopicProgress,
} from '../controllers/study.js';

const router = express.Router();

router.get('/public', getStudyPublic);
router.get('/status', Auth, getStudyStatus);
router.post('/applications', Auth, requestStudyAccess);
router.get('/workspace', Auth, getStudyWorkspace);
router.get('/revision/computer-science/presentations', Auth, getCsPresentations);
router.get('/revision/computer-science/presentations/:id', Auth, getCsPresentation);
router.get('/revision/computer-science/recall', Auth, getCsRecall);
router.put('/revision/computer-science/recall/:id', Auth, saveCsRecall);
router.get('/revision/computer-science/exam', Auth, getCsExam);
router.put('/revision/computer-science/exam', Auth, saveCsExam);
router.put('/workspace', Auth, saveStudyWorkspace);
router.put('/revision/topics/:unitId', Auth, updateStudyTopicProgress);
router.put('/revision/history/session', Auth, saveStudyHistorySession);
router.put('/revision/history/workshop', Auth, saveStudyHistoryWorkshop);
router.put('/revision/history/mock', Auth, saveStudyHistoryMock);
router.post('/revision/history/mock/mark', Auth, markStudyHistoryAnswer);
router.put('/revision/history/ppq', Auth, saveStudyHistoryPpq);
router.post('/revision/history/ppq/attempts', Auth, submitStudyHistoryPpq);
router.post('/exams', Auth, addStudyExam);
router.post('/commitments', Auth, addStudyCommitment);
router.put('/commitments/:commitmentId', Auth, updateStudyCommitment);
router.delete('/commitments/:commitmentId', Auth, deleteStudyCommitment);
router.post(
  '/commitments/:commitmentId/cancel-occurrence',
  Auth,
  cancelStudyOccurrence
);
router.post('/regenerate', Auth, regenerateStudyTimetable);
router.post('/feedback', Auth, submitStudyFeedback);

router.get(
  '/admin/students',
  Auth,
  StudyRole('owner', 'administrator', 'support_moderator'),
  listStudyStudents
);
router.get(
  '/admin/overview',
  Auth,
  StudyRole('owner', 'administrator', 'content_manager', 'support_moderator'),
  getStudyAdminOverview
);
router.patch(
  '/admin/students/:userId',
  Auth,
  StudyRole('owner', 'administrator'),
  reviewStudyStudent
);
router.put('/admin/registration', Auth, StudyOwner, setStudyRegistration);
router.put('/admin/settings', Auth, StudyOwner, updateStudyAdminSettings);
router.post('/admin/test-plan', Auth, StudyOwner, grantStudyTestPlan);

export default router;
