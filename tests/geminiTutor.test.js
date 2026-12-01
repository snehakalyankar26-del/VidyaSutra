import {
  buildGeminiPrompt,
  enrichTutorWithGemini,
  extractGeminiText,
  getGeminiConfig
} from '../src/server/services/geminiTutor.js';
import { buildSocraticTurn } from '../public/js/modules/tutorEngine.js';

describe('Google Gemini Socratic Enrichment Service', () => {
  const baseTurn = buildSocraticTurn({
    topicId: 'phy-kinematics-metro',
    tier: 'nudge',
    difficulty: 'standard',
    locale: 'pune',
    languageAid: 'mr'
  }).response;

  test('getGeminiConfig parses API key and optional model safely', () => {
    expect(getGeminiConfig({})).toEqual({
      configured: false,
      apiKey: '',
      model: 'gemini-2.5-flash'
    });
    expect(
      getGeminiConfig({ GEMINI_API_KEY: '  test-key  ', GEMINI_MODEL: '  gemini-2.5-pro  ' })
    ).toEqual({
      configured: true,
      apiKey: 'test-key',
      model: 'gemini-2.5-pro'
    });
    expect(getGeminiConfig({ GEMINI_API_KEY: 123, GEMINI_MODEL: 456 })).toEqual({
      configured: false,
      apiKey: '',
      model: 'gemini-2.5-flash'
    });
  });

  test('buildGeminiPrompt handles student doubts and language fallbacks', () => {
    const withQuestion = buildGeminiPrompt(baseTurn, 'Why does regenerative braking work?', 'mr');
    expect(withQuestion).toContain('Why does regenerative braking work?');
    expect(withQuestion).toContain('Marathi');

    const fallbackLang = buildGeminiPrompt(baseTurn, '', 'fr');
    expect(fallbackLang).toContain('English');
    expect(fallbackLang).toContain('No specific doubt provided.');

    const defaultArgs = buildGeminiPrompt(baseTurn);
    expect(defaultArgs).toContain('No specific doubt provided.');
  });

  test('extractGeminiText safely extracts candidate text or returns empty string', () => {
    expect(extractGeminiText(null)).toBe('');
    expect(extractGeminiText({ candidates: [{ content: { parts: [] } }] })).toBe('');
    expect(extractGeminiText({ candidates: [{ content: { parts: [{ text: 42 }] } }] })).toBe('');
    expect(
      extractGeminiText({
        candidates: [{ content: { parts: [{ text: '  Think about delta-v!  ' }] } }]
      })
    ).toBe('Think about delta-v!');
  });

  test('enrichTutorWithGemini returns offline baseline when unconfigured', async () => {
    const result = await enrichTutorWithGemini(baseTurn);
    expect(result.source).toBe('offline-socratic');
    expect(result.model).toBeNull();
    expect(result.message).toBe(baseTurn.message);
  });

  test('enrichTutorWithGemini returns live Gemini message on 200 OK', async () => {
    const mockFetch = async (url, init) => {
      expect(url).toContain('gemini-2.5-flash:generateContent');
      expect(init.headers['x-goog-api-key']).toBe('demo-key');
      return {
        ok: true,
        json: async () => ({
          candidates: [
            {
              content: {
                parts: [{ text: 'Try comparing v(t) slope before and after braking!' }]
              }
            }
          ]
        })
      };
    };

    const result = await enrichTutorWithGemini(baseTurn, 'How to find deceleration?', {
      env: { GEMINI_API_KEY: 'demo-key' },
      fetchImpl: mockFetch
    });

    expect(result.source).toBe('gemini');
    expect(result.model).toBe('gemini-2.5-flash');
    expect(result.message).toBe('Try comparing v(t) slope before and after braking!');
    expect(result.fallbackMessage).toBe(baseTurn.message);
  });

  test('enrichTutorWithGemini falls back cleanly on HTTP error, empty reply, or timeout', async () => {
    const httpErr = await enrichTutorWithGemini(baseTurn, 'Q?', {
      env: { GEMINI_API_KEY: 'demo-key' },
      fetchImpl: async () => ({ ok: false, status: 503 })
    });
    expect(httpErr.source).toBe('offline-socratic');
    expect(httpErr.fallbackReason).toBe('gemini_unavailable');

    const emptyReply = await enrichTutorWithGemini(baseTurn, 'Q?', {
      env: { GEMINI_API_KEY: 'demo-key' },
      fetchImpl: async () => ({ ok: true, json: async () => ({}) })
    });
    expect(emptyReply.source).toBe('offline-socratic');
    expect(emptyReply.fallbackReason).toBe('gemini_unavailable');

    const timedOut = await enrichTutorWithGemini(baseTurn, 'Q?', {
      env: { GEMINI_API_KEY: 'demo-key' },
      timeoutMs: 5,
      fetchImpl: (_url, { signal }) =>
        new Promise((_resolve, reject) => {
          signal.addEventListener('abort', () => reject(new Error('Aborted')));
        })
    });
    expect(timedOut.source).toBe('offline-socratic');
    expect(timedOut.fallbackReason).toBe('gemini_unavailable');
  });

  test('enrichTutorWithGemini uses global fetch when fetchImpl is omitted', async () => {
    const origFetch = globalThis.fetch;
    globalThis.fetch = async () => ({
      ok: true,
      json: async () => ({
        candidates: [{ content: { parts: [{ text: 'Global fetch Socratic hint.' }] } }]
      })
    });
    try {
      const result = await enrichTutorWithGemini(baseTurn, 'Q?', {
        env: { GEMINI_API_KEY: 'demo-key' }
      });
      expect(result.source).toBe('gemini');
      expect(result.message).toBe('Global fetch Socratic hint.');
    } finally {
      globalThis.fetch = origFetch;
    }
  });
});
