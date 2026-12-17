import { getDatabase, updateDatabase } from '../storage/store.js';
import { calculateQuest9Summary, completeQuest, generateQuestState, regenerateFutureQuestPlan, validateQuestState } from '../services/quest9.js';
import { head, issueSignedToken, presignUrl } from '@vercel/blob';
import { handleUpload } from '@vercel/blob/client';

const ECONOMICS_ARCHIVE_PATH = 'quest9/economics/0455-authorised-papers.zip';
const ECONOMICS_ARCHIVE_MAX_BYTES = 30 * 1024 * 1024;

const STARTER_PAPER = {
  year: '2024', session: 'May/June', variant: '11', topic: 'Uncategorised',
  title: 'Cambridge IGCSE Economics 0455/11 Paper 1, May/June 2024',
  attribution: '© Cambridge University Press & Assessment 2024. Accessed via Physics & Maths Tutor. Private, non-commercial educational use only.',
  questionUrl: 'https://pmt.physicsandmathstutor.com/download/Economics/GCSE/Past-Papers/CIE/Paper-1/QP/June%202024%20%28v1%29%20QP.pdf',
  markSchemeUrl: 'https://pmt.physicsandmathstutor.com/download/Economics/GCSE/Past-Papers/CIE/Paper-1/MS/June%202024%20%28v1%29%20MS.pdf',
};

async function downloadAuthorisedPdf(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(30_000) });
  if (!response.ok) throw new Error(`Source returned ${response.status}.`);
  const size = Number(response.headers.get('content-length') || 0);
  if (size > 3_000_000) throw new Error('Source PDF is unexpectedly large.');
  const content = Buffer.from(await response.arrayBuffer());
  if (content.length > 3_000_000 || content.subarray(0, 4).toString() !== '%PDF') throw new Error('Source did not return a valid PDF.');
  return content.toString('base64');
}

function ownerQuestState(database) {
  if (!database.quest9) database.quest9 = generateQuestState();
  else if ((database.quest9.planVersion || 1) < 5) database.quest9 = regenerateFutureQuestPlan(database.quest9, { holidayStart: '2026-12-13', intensity: 'intensive' });
  return database.quest9;
}

export const getQuest9 = async (req, res) => {
  try {
    const database = await getDatabase();
    const needsPlanMigration = !database.quest9 || (database.quest9.planVersion || 1) < 5;
    const state = needsPlanMigration ? await updateDatabase((stored) => ownerQuestState(stored)) : database.quest9;
    return res.json({ state, summary: calculateQuest9Summary(state) });
  }
  catch (error) { return res.status(500).json({ message: 'Unable to load Quest 9.' }); }
};

export const saveQuest9 = async (req, res) => {
  try {
    const state = await updateDatabase((database) => {
      const next = validateQuestState(req.body.state); next.updatedAt = new Date().toISOString(); database.quest9 = next; return next;
    });
    return res.json({ state, summary: calculateQuest9Summary(state) });
  } catch (error) { return res.status(400).json({ message: error.message || 'Unable to save Quest 9.' }); }
};

export const updateQuest9Quest = async (req, res) => {
  try {
    const state = await updateDatabase((database) => { const current = ownerQuestState(database); completeQuest(current, req.params.questId, Boolean(req.body.completed)); return current; });
    return res.json({ state, summary: calculateQuest9Summary(state) });
  } catch (error) { return res.status(400).json({ message: error.message || 'Unable to update quest.' }); }
};

export const resetQuest9 = async (req, res) => {
  try { const state = await updateDatabase((database) => { database.quest9 = generateQuestState(); return database.quest9; }); return res.json({ state, summary: calculateQuest9Summary(state) }); }
  catch { return res.status(500).json({ message: 'Unable to reset Quest 9.' }); }
};

export const regenerateQuest9 = async (req, res) => {
  try {
    const state = await updateDatabase((database) => {
      database.quest9 = regenerateFutureQuestPlan(ownerQuestState(database), req.body.settings || {});
      return database.quest9;
    });
    return res.json({ state, summary: calculateQuest9Summary(state) });
  } catch (error) { return res.status(400).json({ message: error.message || 'Unable to regenerate future quests.' }); }
};

// This endpoint only relays an explicitly authorised starter pair at the
// owner's request. The client stores the files in IndexedDB; the server does
// not persist paper content or issue background requests.
export const getEconomicsStarterPaper = async (req, res) => {
  try {
    const [questionPdf, markSchemePdf] = await Promise.all([
      downloadAuthorisedPdf(STARTER_PAPER.questionUrl),
      downloadAuthorisedPdf(STARTER_PAPER.markSchemeUrl),
    ]);
    res.set('Cache-Control', 'private, max-age=3600');
    return res.json({ metadata: STARTER_PAPER, questionPdf, markSchemePdf });
  } catch (error) {
    return res.status(502).json({ message: error.message || 'Unable to retrieve the authorised starter paper.' });
  }
};

// The papers are never bundled with the client or exposed as a public asset.
// An authenticated owner receives a short-lived read URL only when needed.
export const getEconomicsArchive = async (req, res) => {
  try {
    const archive = await head(ECONOMICS_ARCHIVE_PATH);
    const validUntil = Date.now() + (5 * 60 * 1000);
    const signedToken = await issueSignedToken({ pathname: ECONOMICS_ARCHIVE_PATH, operations: ['get'], validUntil });
    const { presignedUrl } = await presignUrl(signedToken, {
      access: 'private', operation: 'get', pathname: ECONOMICS_ARCHIVE_PATH, validUntil,
    });
    res.set('Cache-Control', 'private, no-store');
    return res.json({ available: true, url: presignedUrl, size: archive.size, updatedAt: archive.uploadedAt });
  } catch (error) {
    if (/not found|does not exist/i.test(error.message || '')) return res.json({ available: false });
    return res.status(503).json({ message: 'The private Economics archive is unavailable right now.' });
  }
};

// handleUpload verifies Vercel Blob's signed completion callback before it can
// invoke onUploadCompleted. Browser token requests are owner-authenticated by
// the route middleware.
export const uploadEconomicsArchive = async (req, res) => {
  try {
    const response = await handleUpload({
      body: req.body,
      request: req,
      onBeforeGenerateToken: async (pathname) => {
        if (pathname !== ECONOMICS_ARCHIVE_PATH) throw new Error('Unexpected archive path.');
        return {
          allowedContentTypes: ['application/zip', 'application/x-zip-compressed'],
          maximumSizeInBytes: ECONOMICS_ARCHIVE_MAX_BYTES,
          allowOverwrite: true,
          addRandomSuffix: false,
          tokenPayload: 'owner-authorised-economics-archive',
        };
      },
      onUploadCompleted: async () => {},
    });
    return res.status(200).json(response);
  } catch (error) {
    return res.status(400).json({ message: error.message || 'Unable to prepare the private archive upload.' });
  }
};
