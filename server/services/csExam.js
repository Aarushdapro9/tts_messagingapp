import { CS_PACK_IDS } from './csPackIds.js';
const EXAM_IDS = new Set([...CS_PACK_IDS].filter((id) => id.startsWith('exam_practice-')));
export function validateCsExam(input) {
 if (!input || typeof input !== 'object' || !['active','complete'].includes(input.status) || !Array.isArray(input.questionIds) || input.questionIds.length < 1 || input.questionIds.length > 20 || new Set(input.questionIds).size !== input.questionIds.length || input.questionIds.some((id) => !EXAM_IDS.has(id))) throw new Error('Invalid exam session.');
 if (!Number.isSafeInteger(input.deadline) || !Number.isSafeInteger(input.startedAt) || input.deadline <= input.startedAt || input.deadline - input.startedAt > 4 * 3600000 || typeof input.id !== 'string' || !/^[a-zA-Z0-9-]{1,80}$/.test(input.id)) throw new Error('Invalid exam timer.');
 const answers = {}, marks = {};
 for (const id of input.questionIds) {
  const answer = input.answers?.[id] ?? '';
  const pointList = input.marks?.[id] ?? [];
  if (typeof answer !== 'string' || answer.length > 10000 || !Array.isArray(pointList) || pointList.length > 8 || pointList.some((point) => typeof point !== 'boolean')) throw new Error('Invalid exam response.');
  answers[id] = answer; marks[id] = pointList;
 }
 return {id:input.id,status:input.status,questionIds:input.questionIds,startedAt:input.startedAt,deadline:input.deadline,answers,marks};
}
