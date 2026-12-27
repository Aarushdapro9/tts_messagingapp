import { historyRevisionQuestions } from './historyContent.mjs';

export const historyPracticeQuestions = historyRevisionQuestions;

export function historyPracticeSummary(answers = {}, questions = historyPracticeQuestions) {
  const mcqs = questions.filter((question) => question.format === 'mcq');
  const marked = mcqs.filter((question) => Number.isInteger(answers[question.id]));
  return {
    correct: marked.filter((question) => answers[question.id] === question.answer).length,
    marked: marked.length,
    total: mcqs.length,
    written: questions.filter((question) => question.format === 'written' && String(answers[question.id] || '').trim()).length,
  };
}
