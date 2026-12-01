/**
 * VidyaSutra - Educational API Router (/api/insights, /api/tutor)
 */

import { Router } from 'express';
import { getCurriculumTopics } from '../../../public/js/modules/curriculum.js';
import { generateLearningInsights } from '../../../public/js/modules/insights.js';
import { buildSocraticTurn } from '../../../public/js/modules/tutorEngine.js';
import { enrichTutorWithGemini } from '../services/geminiTutor.js';
import {
  validateFlashcard,
  validatePreferences,
  validateStudySession,
  validateTutorRequest
} from '../../../public/js/modules/validators.js';

const router = Router();
const topics = getCurriculumTopics();

function collectValidRecords(items, validator) {
  if (!Array.isArray(items)) {
    return [];
  }
  return items
    .map(validator)
    .filter((res) => res.valid)
    .map((res) => res.data);
}

router.post('/insights', (req, res) => {
  const body = req.body && typeof req.body === 'object' ? req.body : {};
  const prefCheck = validatePreferences(body.preferences || {});
  if (!prefCheck.valid) {
    return res.status(400).json({
      error: 'Invalid preferences payload',
      details: prefCheck.errors
    });
  }

  const sessions = collectValidRecords(body.sessions, validateStudySession);
  const flashcards = collectValidRecords(body.flashcards, validateFlashcard);

  const insights = generateLearningInsights(
    { preferences: prefCheck.data, sessions, flashcards },
    topics
  );

  return res.status(200).json({
    success: true,
    count: insights.length,
    insights
  });
});

router.post('/tutor', async (req, res) => {
  const check = validateTutorRequest(req.body);
  if (!check.valid) {
    return res.status(400).json({
      error: 'Invalid tutor request',
      details: check.errors
    });
  }

  const turn = buildSocraticTurn(check.data);
  if (!turn.ok) {
    return res.status(404).json({ error: turn.error });
  }

  const enrichedTutor = await enrichTutorWithGemini(turn.response, check.data.question, {
    languageAid: check.data.languageAid
  });

  return res.status(200).json({
    success: true,
    tutor: enrichedTutor
  });
});

export default router;
