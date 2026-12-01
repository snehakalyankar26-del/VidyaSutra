import request from 'supertest';
import app from '../src/server/app.js';
import { globalErrorHandler } from '../src/server/middleware/errorHandler.js';

describe('Express Server, Security Headers & Educational API', () => {
  test('GET /health and /api/health return healthy status and strict Helmet CSP headers', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.service).toBe('VidyaSutra');
    expect(typeof res.body.geminiConfigured).toBe('boolean');
    expect(res.body.geminiModel).toBeTruthy();
    expect(res.headers['content-security-policy']).toContain("default-src 'self'");
    expect(res.headers['x-content-type-options']).toBe('nosniff');

    const apiHealth = await request(app).get('/api/health');
    expect(apiHealth.status).toBe(200);
  });

  test('serves static HTML and assets with proper Cache-Control headers', async () => {
    const htmlRes = await request(app).get('/index.html');
    expect(htmlRes.status).toBe(200);
    expect(htmlRes.headers['cache-control']).toBe('no-cache, must-revalidate');

    const cssRes = await request(app).get('/css/style.css');
    expect(cssRes.status).toBe(200);
    expect(cssRes.headers['cache-control']).toContain('max-age=86400');

    const txtRes = await request(app).get('/robots.txt');
    expect(txtRes.status).toBe(200);

    const spaRes = await request(app).get('/curriculum/physics').set('Accept', 'text/html');
    expect(spaRes.status).toBe(200);
  });

  test('POST /api/insights validates inputs and returns server-computed insights', async () => {
    const bad = await request(app)
      .post('/api/insights')
      .send({ preferences: { dailyGoalMinutes: 2 } });
    expect(bad.status).toBe(400);

    const nonObject = await request(app)
      .post('/api/insights')
      .set('Content-Type', 'text/plain')
      .send('hello');
    expect(nonObject.status).toBe(200);

    const ok = await request(app)
      .post('/api/insights')
      .send({
        preferences: { dailyGoalMinutes: 40 },
        sessions: [
          { topicId: 'phy-kinematics-metro', minutes: 25, accuracy: 85, date: '2026-12-02' },
          { topicId: '' }
        ],
        flashcards: [{ topicId: 'phy-kinematics-metro', front: 'Q1', back: 'A1' }, { topicId: '' }]
      });
    expect(ok.status).toBe(200);
    expect(ok.body.success).toBe(true);
    expect(ok.body.count).toBeGreaterThan(0);

    const emptyArrays = await request(app).post('/api/insights').send({});
    expect(emptyArrays.status).toBe(200);
  });

  test('POST /api/tutor validates payload, handles missing topic, and returns Socratic turn', async () => {
    const invalid = await request(app).post('/api/tutor').send({});
    expect(invalid.status).toBe(400);

    const notFound = await request(app).post('/api/tutor').send({ topicId: 'no-such-topic' });
    expect(notFound.status).toBe(404);

    const ok = await request(app).post('/api/tutor').send({
      topicId: 'math-trig-sinhagad',
      tier: 'analogy',
      locale: 'pune',
      languageAid: 'mr'
    });
    expect(ok.status).toBe(200);
    expect(ok.body.tutor.bilingualTerm).toContain('त्रिकोणमिती');
    expect(ok.body.tutor.source).toBe('offline-socratic');
  });

  test('returns 404 JSON for unknown non-HTML or API endpoints', async () => {
    const api404 = await request(app).get('/api/unknown-endpoint');
    expect(api404.status).toBe(404);
    expect(api404.body.error).toBe('Resource Not Found');

    const nonHtml404 = await request(app).get('/missing.json').set('Accept', 'application/json');
    expect(nonHtml404.status).toBe(404);
  });

  test('globalErrorHandler masks 500 details in production and exposes custom errors safely', () => {
    const origEnv = process.env.NODE_ENV;
    const makeRes = () => {
      const out = { statusCode: 0, body: null };
      const res = {
        status(code) {
          out.statusCode = code;
          return res;
        },
        json(payload) {
          out.body = payload;
          return out;
        },
        out
      };
      return res;
    };

    process.env.NODE_ENV = 'production';
    const r1 = makeRes();
    globalErrorHandler(new Error('DB secret'), {}, r1, () => {});
    expect(r1.out).toEqual({ statusCode: 500, body: { error: 'Internal Server Error' } });

    process.env.NODE_ENV = 'development';
    const r2 = makeRes();
    globalErrorHandler(null, {}, r2, () => {});
    expect(r2.out).toEqual({ statusCode: 500, body: { error: 'Unexpected Error' } });

    const r3 = makeRes();
    globalErrorHandler({ status: 422, message: 'Bad entity' }, {}, r3, () => {});
    expect(r3.out).toEqual({ statusCode: 422, body: { error: 'Bad entity' } });

    process.env.NODE_ENV = origEnv;
  });
});
