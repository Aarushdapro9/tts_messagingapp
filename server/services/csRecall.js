const DAY = 24 * 60 * 60 * 1000;
const intervals = [1, 3, 7, 14, 30];

export function updateRecallRating(previous, rating, now = Date.now()) {
  if (!['again', 'hard', 'good', 'easy'].includes(rating) || !Number.isFinite(now)) throw new Error('Invalid review.');
  const oldLevel = Number.isInteger(previous?.level) ? Math.max(0, Math.min(5, previous.level)) : 0;
  const level = rating === 'again' ? 0 : Math.min(5, Math.max(1, oldLevel + (rating === 'hard' ? 0 : rating === 'easy' ? 2 : 1)));
  const delay = rating === 'again' ? 10 * 60 * 1000 : (rating === 'hard' ? DAY : intervals[level - 1] * DAY);
  return { level, needsReview: rating === 'again' || rating === 'hard', lastRating: rating, reviewedAt: new Date(now).toISOString(), dueAt: new Date(now + delay).toISOString() };
}

export function updateRecallCard(previous, remembered, now = Date.now()) {
  if (typeof remembered !== 'boolean' || !Number.isFinite(now)) throw new Error('Invalid review.');
  const previousLevel = Number.isInteger(previous?.level) ? Math.max(0, Math.min(5, previous.level)) : 0;
  const level = remembered ? Math.min(previousLevel + 1, intervals.length) : 0;
  return { level, needsReview: !remembered, reviewedAt: new Date(now).toISOString(), dueAt: new Date(now + (remembered ? intervals[level - 1] * DAY : 10 * 60 * 1000)).toISOString() };
}
