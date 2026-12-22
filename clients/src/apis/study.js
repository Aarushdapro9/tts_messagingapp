import axios from 'axios';

// Use the same configured API origin as the rest of the app.  The localhost
// fallback is only for a local development server; production requests must
// stay on the deployed API origin rather than trying the visitor's localhost.
const apiRoot = process.env.REACT_APP_API_URL || process.env.REACT_APP_SERVER_URL || '';
const token = () => {
  try {
    return JSON.parse(localStorage.getItem('userInfo') || '{}').token || localStorage.getItem('userToken') || '';
  } catch {
    return localStorage.getItem('userToken') || '';
  }
};
const client = () => axios.create({ baseURL: `${apiRoot}/api/study`, headers: { Authorization: `Bearer ${token()}` } });

export const studyStatus = () => client().get('/status').then((response) => response.data);
export const requestStudyAccess = () => client().post('/applications').then((response) => response.data);
export const getStudyWorkspace = () => client().get('/workspace').then((response) => response.data);
export const saveStudyWorkspace = (state) => client().put('/workspace', { state }).then((response) => response.data);
export const addStudyCommitment = (commitment) => client().post('/commitments', { commitment }).then((response) => response.data);
export const updateStudyCommitment = (id, commitment) => client().put(`/commitments/${id}`, { commitment }).then((response) => response.data);
export const deleteStudyCommitment = (id) => client().delete(`/commitments/${id}`).then((response) => response.data);
export const cancelStudyOccurrence = (id, date) => client().post(`/commitments/${id}/cancel-occurrence`, { date }).then((response) => response.data);
export const regenerateStudyTimetable = (from) => client().post('/regenerate', { from }).then((response) => response.data);
export const getStudyStudents = () => client().get('/admin/students').then((response) => response.data);
export const reviewStudyStudent = (id, status, reason = '') => client().patch(`/admin/students/${id}`, { status, reason }).then((response) => response.data);
export const setStudyRegistration = (registrationOpen, betaCapacity) => client().put('/admin/registration', { registrationOpen, betaCapacity }).then((response) => response.data);
export const submitStudyFeedback = (type, message) => client().post('/feedback', { type, message }).then((response) => response.data);
