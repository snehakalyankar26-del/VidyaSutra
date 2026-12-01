/**
 * VidyaSutra - Google Gemini Socratic Tutor Enrichment Service
 * Enriches deterministic Socratic responses with live Gemini reasoning
 * when GEMINI_API_KEY is configured, with automatic offline fallback.
 */

const DEFAULT_MODEL = 'gemini-2.5-flash';
const GEMINI_ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/models';
const DEFAULT_TIMEOUT_MS = 8000;

const LANGUAGE_LABELS = {
  en: 'English',
  mr: 'English with key Marathi technical terms',
  hi: 'English with key Hindi technical terms'
};

export function getGeminiConfig(env = process.env) {
  const apiKey = typeof env.GEMINI_API_KEY === 'string' ? env.GEMINI_API_KEY.trim() : '';
  const rawModel = typeof env.GEMINI_MODEL === 'string' ? env.GEMINI_MODEL.trim() : '';
  return {
    configured: Boolean(apiKey),
    apiKey,
    model: rawModel || DEFAULT_MODEL
  };
}

export function buildGeminiPrompt(baseTurn, question = '', languageAid = 'en') {
  const langLabel = LANGUAGE_LABELS[languageAid] || LANGUAGE_LABELS.en;
  const studentDoubt = String(question || '').trim() || 'No specific doubt provided.';
  return [
    'You are VidyaSutra, a Socratic adaptive tutor for Indian students.',
    `Topic: ${baseTurn.title} (${baseTurn.bilingualTerm})`,
    `Key Formula: ${baseTurn.formula}`,
    `Scaffolding Tier: ${baseTurn.tier} | Difficulty: ${baseTurn.difficulty} | Lens: ${baseTurn.locale}`,
    `Language Style: ${langLabel}`,
    `Student Question: ${studentDoubt}`,
    `Offline Baseline Hint: ${baseTurn.message}`,
    'Instructions: Respond in <= 90 words. Keep a guiding Socratic tone; do not spoil the final answer on nudge or analogy tiers.'
  ].join('\n');
}

export function extractGeminiText(payload) {
  const parts = payload?.candidates?.[0]?.content?.parts;
  if (!Array.isArray(parts) || parts.length === 0) {
    return '';
  }
  const text = parts[0]?.text;
  return typeof text === 'string' ? text.trim() : '';
}

async function requestGeminiReply(prompt, config, fetchImpl, timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const url = `${GEMINI_ENDPOINT}/${encodeURIComponent(config.model)}:generateContent`;

  try {
    const response = await fetchImpl(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': config.apiKey
      },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.4, maxOutputTokens: 240 }
      }),
      signal: controller.signal
    });

    if (!response.ok) {
      throw new Error(`Gemini HTTP ${response.status}`);
    }

    const data = await response.json();
    const text = extractGeminiText(data);
    if (!text) {
      throw new Error('Gemini returned empty response');
    }
    return text;
  } finally {
    clearTimeout(timer);
  }
}

export async function enrichTutorWithGemini(baseTurn, question = '', options = {}) {
  const config = getGeminiConfig(options.env);
  if (!config.configured) {
    return { ...baseTurn, source: 'offline-socratic', model: null };
  }

  const fetchImpl = options.fetchImpl || fetch;
  const timeoutMs = options.timeoutMs || DEFAULT_TIMEOUT_MS;
  const prompt = buildGeminiPrompt(baseTurn, question, options.languageAid || 'en');

  try {
    const aiText = await requestGeminiReply(prompt, config, fetchImpl, timeoutMs);
    return {
      ...baseTurn,
      message: aiText,
      fallbackMessage: baseTurn.message,
      source: 'gemini',
      model: config.model
    };
  } catch {
    return {
      ...baseTurn,
      source: 'offline-socratic',
      model: config.model,
      fallbackReason: 'gemini_unavailable'
    };
  }
}
