import axios from 'axios';

const api = () => axios.create({ baseURL: process.env.REACT_APP_SERVER_URL || '', headers: { Authorization: localStorage.getItem('userToken') || '' } });
export const getQuest9 = async () => (await api().get('/api/quest9')).data;
export const saveQuest9 = async (state) => (await api().put('/api/quest9', { state })).data;
export const completeQuest9Quest = async (questId, completed) => (await api().patch(`/api/quest9/quests/${questId}`, { completed })).data;
export const resetQuest9 = async () => (await api().post('/api/quest9/reset')).data;
export const regenerateQuest9 = async (settings) => (await api().post('/api/quest9/regenerate', { settings })).data;
export const getEconomicsStarterPaper = async () => (await api().get('/api/quest9/economics/starter-paper')).data;
export const saveEconomicsProgress = async (progress, transaction) => (await api().post('/api/quest9/economics/progress', { progress, transaction })).data;
export const resetEconomicsProgress = async () => (await api().post('/api/quest9/economics/reset')).data;
export const getScienceContent = async () => (await api().get('/api/quest9/science/content')).data;
export const saveScienceProgress = async (progress, transaction) => (await api().post('/api/quest9/science/progress', { progress, transaction })).data;
export const resetScienceProgress = async () => (await api().post('/api/quest9/science/reset')).data;
export const getScienceCalculation = async (templateId, seed) => (await api().get(`/api/quest9/science/calculations/${templateId}`, { params: { seed } })).data;
export const getSmartSciencePlan = async (minutes, award) => (await api().get('/api/quest9/science/smart-plan', { params: { minutes, award } })).data;
