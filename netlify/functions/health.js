/**
 * VidyaSutra - Netlify Serverless Health Probe
 */

import { getGeminiConfig } from '../../src/server/services/geminiTutor.js';

export async function handler(_event, _context) {
  const gemini = getGeminiConfig();
  return {
    statusCode: 200,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-cache'
    },
    body: JSON.stringify({
      status: 'ok',
      service: 'VidyaSutra',
      version: '1.0.0',
      platform: 'Netlify Functions',
      geminiConfigured: gemini.configured,
      geminiModel: gemini.model,
      timestamp: new Date().toISOString()
    })
  };
}
