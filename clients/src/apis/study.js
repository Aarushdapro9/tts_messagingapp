import axios from 'axios';

// Use the same configured API origin as the rest of the app.  The localhost
// fallback is only for a local development server; production requests must
// stay on the deployed API origin rather than trying the visitor's localhost.
const apiRoot =
  process.env.REACT_APP_API_URL || process.env.REACT_APP_SERVER_URL || '';
const token = () => {
  try {
    return (
      JSON.parse(localStorage.getItem('userInfo') || '{}').token ||
      localStorage.getItem('userToken') ||
      ''
    );
  } catch {
    return localStorage.getItem('userToken') || '';
  }
};
const client = () =>
  axios.create({
    baseURL: `${apiRoot}/api/study`,
    headers: { Authorization: `Bearer ${token()}` },
  });

export const getStudyPublic = () =>
  client()
    .get('/public')
    .then((response) => response.data);
export const getCsPresentations = () => client().get('/revision/computer-science/presentations').then((response) => response.data);
export const getCsPresentation = (id) => client().get(`/revision/computer-science/presentations/${encodeURIComponent(id)}`, { responseType: 'blob' }).then((response) => response.data);
export const getCsRecall = () => client().get('/revision/computer-science/recall').then((response) => response.data);
export const saveCsRecall = (id, remembered) => client().put(`/revision/computer-science/recall/${id}`, { remembered }).then((response) => response.data);
export const rateCsPackCard = (id, rating) => client().put(`/revision/computer-science/recall/${encodeURIComponent(id)}`, { rating }).then((response) => response.data);
export const getCsExam = () => client().get('/revision/computer-science/exam').then((response) => response.data);
export const saveCsExam = (session, revision) => client().put('/revision/computer-science/exam', { session, revision }).then((response) => response.data);
export const studyStatus = () =>
  client()
    .get('/status')
    .then((response) => response.data);
export const requestStudyAccess = () =>
  client()
    .post('/applications')
    .then((response) => response.data);
export const getStudyWorkspace = () =>
  client()
    .get('/workspace')
    .then((response) => response.data);
export const saveStudyWorkspace = (state) =>
  client()
    .put('/workspace', { state })
    .then((response) => response.data);
export const updateStudyTopicProgress = (unitId, status) =>
  client()
    .put(`/revision/topics/${encodeURIComponent(unitId)}`, { status })
    .then((response) => response.data);
export const saveStudyHistorySession = (session) =>
  client().put('/revision/history/session', { session }).then((response) => response.data);
export const saveStudyHistoryWorkshop = (workshop) =>
  client().put('/revision/history/workshop', { workshop }).then((response) => response.data);
export const saveStudyHistoryMock = (mock) =>
  client().put('/revision/history/mock', { mock }).then((response) => response.data);
export const markStudyHistoryAnswer = (request) =>
  client().post('/revision/history/mock/mark', request).then((response) => response.data);
export const saveStudyHistoryPpq = (ppq) =>
  client().put('/revision/history/ppq', { ppq }).then((response) => response.data);
export const submitStudyHistoryPpq = (attempt) =>
  client().post('/revision/history/ppq/attempts', { attempt }).then((response) => response.data);
export const addStudyExam = (exam) =>
  client()
    .post('/exams', { exam })
    .then((response) => response.data);
export const addStudyCommitment = (commitment) =>
  client()
    .post('/commitments', { commitment })
    .then((response) => response.data);
export const updateStudyCommitment = (id, commitment) =>
  client()
    .put(`/commitments/${id}`, { commitment })
    .then((response) => response.data);
export const deleteStudyCommitment = (id) =>
  client()
    .delete(`/commitments/${id}`)
    .then((response) => response.data);
export const cancelStudyOccurrence = (id, date) =>
  client()
    .post(`/commitments/${id}/cancel-occurrence`, { date })
    .then((response) => response.data);
export const regenerateStudyTimetable = (from) =>
  client()
    .post('/regenerate', { from })
    .then((response) => response.data);
export const getStudyStudents = () =>
  client()
    .get('/admin/students')
    .then((response) => response.data);
export const getStudyAdminOverview = () =>
  client()
    .get('/admin/overview')
    .then((response) => response.data);
export const reviewStudyStudent = (id, status, options = {}) =>
  client()
    .patch(`/admin/students/${id}`, {
      status,
      ...(typeof options === 'string' ? { reason: options } : options),
    })
    .then((response) => response.data);
export const setStudyRegistration = (registrationOpen, betaCapacity, approvalRequired) =>
  client()
    .put('/admin/registration', { registrationOpen, betaCapacity, approvalRequired })
    .then((response) => response.data);
export const updateStudyAdminSettings = (payload) =>
  client()
    .put('/admin/settings', payload)
    .then((response) => response.data);
export const grantStudyTestPlan = (userId, planId) =>
  client()
    .post('/admin/test-plan', { userId, planId })
    .then((response) => response.data);
export const submitStudyFeedback = (type, message) =>
  client()
    .post('/feedback', { type, message })
    .then((response) => response.data);
