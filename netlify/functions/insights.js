/**
 * VidyaSutra - Netlify Serverless Insights Function
 */

import { getCurriculumTopics } from '../../public/js/modules/curriculum.js';
import { generateLearningInsights } from '../../public/js/modules/insights.js';
import {
  validateFlashcard,
  validatePreferences,
  validateStudySession
} from '../../public/js/modules/validators.js';

const topics = getCurriculumTopics();

export async function handler(event, _context) {
  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ error: 'Method Not Allowed. Use POST.' })
    };
  }

  let body = {};
  try {
    body = JSON.parse(event.body || '{}');
  } catch {
    return {
      statusCode: 400,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ error: 'Malformed JSON payload.' })
    };
  }

  const prefCheck = validatePreferences(body.preferences || {});
  if (!prefCheck.valid) {
    return {
      statusCode: 400,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ error: 'Invalid preferences payload', details: prefCheck.errors })
    };
  }

  const sessions = Array.isArray(body.sessions)
    ? body.sessions
        .map(validateStudySession)
        .filter((r) => r.valid)
        .map((r) => r.data)
    : [];

  const flashcards = Array.isArray(body.flashcards)
    ? body.flashcards
        .map(validateFlashcard)
        .filter((r) => r.valid)
        .map((r) => r.data)
    : [];

  const insights = generateLearningInsights(
    { preferences: prefCheck.data, sessions, flashcards },
    topics
  );

  return {
    statusCode: 200,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-cache'
    },
    body: JSON.stringify({
      success: true,
      count: insights.length,
      insights
    })
  };
}
