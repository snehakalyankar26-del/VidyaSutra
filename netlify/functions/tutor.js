/**
 * VidyaSutra - Netlify Serverless Socratic Adaptive Tutor Function
 */

import { buildSocraticTurn } from '../../public/js/modules/tutorEngine.js';
import { validateTutorRequest } from '../../public/js/modules/validators.js';
import { enrichTutorWithGemini } from '../../src/server/services/geminiTutor.js';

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

  const check = validateTutorRequest(body);
  if (!check.valid) {
    return {
      statusCode: 400,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ error: 'Invalid tutor request', details: check.errors })
    };
  }

  const turn = buildSocraticTurn(check.data);
  if (!turn.ok) {
    return {
      statusCode: 404,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ error: turn.error })
    };
  }

  const enrichedTutor = await enrichTutorWithGemini(turn.response, check.data.question, {
    languageAid: check.data.languageAid
  });

  return {
    statusCode: 200,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-cache'
    },
    body: JSON.stringify({
      success: true,
      tutor: enrichedTutor
    })
  };
}
