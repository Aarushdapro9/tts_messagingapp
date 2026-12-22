import { getDatabase } from '../storage/store.js';
import { isOwnerEmail } from './user.js';
import {
  entitlementFor,
  membershipFor,
  membershipIsActive,
  studyPlatform,
} from '../services/studyPlatform.js';

const validRoles = new Set([
  'owner',
  'administrator',
  'content_manager',
  'support_moderator',
]);

export const activeStudyRole = (membership) =>
  membershipIsActive(membership) && validRoles.has(membership.role)
    ? membership.role
    : null;

export const StudyRole =
  (...allowedRoles) =>
  async (req, res, next) => {
    try {
      if (isOwnerEmail(req.rootUser?.email)) {
        req.studyRole = 'owner';
        return next();
      }
      const database = await getDatabase();
      const membership = membershipFor(studyPlatform(database), req.rootUserId);
      const role = activeStudyRole(membership);
      if (!role || !allowedRoles.includes(role))
        return res
          .status(403)
          .json({ error: 'Study Platform administrative access is required.' });
      req.studyRole = role;
      return next();
    } catch (error) {
      return res
        .status(500)
        .json({ error: 'Unable to verify Study Platform permissions.' });
    }
  };

export const StudyOwner = StudyRole('owner');

export const StudyFeature = (feature) => async (req, res, next) => {
  try {
    if (isOwnerEmail(req.rootUser?.email)) return next();
    const database = await getDatabase();
    const platform = studyPlatform(database);
    const membership = membershipFor(platform, req.rootUserId);
    if (
      !membershipIsActive(membership) ||
      !entitlementFor(platform, membership)[feature]
    )
      return res.status(403).json({
        error:
          'This Study Platform feature is not available on your current plan.',
      });
    req.studyMembership = membership;
    return next();
  } catch (error) {
    return res
      .status(500)
      .json({ error: 'Unable to verify Study Platform feature access.' });
  }
};
