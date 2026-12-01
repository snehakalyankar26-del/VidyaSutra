/**
 * VidyaSutra - Health Check Router
 */

import { Router } from 'express';
import { getGeminiConfig } from '../services/geminiTutor.js';

const router = Router();

router.get('/', (_req, res) => {
  const gemini = getGeminiConfig();
  res.status(200).json({
    status: 'ok',
    service: 'VidyaSutra',
    version: '1.0.0',
    geminiConfigured: gemini.configured,
    geminiModel: gemini.model,
    uptime: `${Math.floor(process.uptime())}s`,
    timestamp: new Date().toISOString()
  });
});

export default router;
