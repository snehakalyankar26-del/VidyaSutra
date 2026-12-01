import {
  sanitizeText,
  isValidIsoDate,
  normalizeId,
  validateStudySession,
  validateFlashcard,
  validatePreferences,
  validateTutorRequest
} from '../public/js/modules/validators.js';

describe('Input Validators & Sanitization', () => {
  test('sanitizeText strips control chars, trims, and truncates', () => {
    expect(sanitizeText(123)).toBe('');
    expect(sanitizeText('  hello\x00world  ', 8)).toBe('hello wo');
  });

  test('isValidIsoDate rejects non-strings, invalid formats, and fake dates like Feb 30', () => {
    expect(isValidIsoDate(null)).toBe(false);
    expect(isValidIsoDate('2026-02-30')).toBe(false);
    expect(isValidIsoDate('2024-02-29')).toBe(true);
    expect(isValidIsoDate('2026-12-02')).toBe(true);
  });

  test('normalizeId preserves valid IDs and generates safe ones otherwise', () => {
    expect(normalizeId('ses-123_ok')).toBe('ses-123_ok');
    expect(normalizeId('bad id!')).toMatch(/^rec-/);
  });

  test('validateStudySession validates and rejects invalid fields', () => {
    expect(validateStudySession(null).valid).toBe(false);
    const bad = validateStudySession({ topicId: '', minutes: 0, accuracy: 120, date: 'bad' });
    expect(bad.valid).toBe(false);
    expect(bad.errors.length).toBe(4);

    const ok = validateStudySession({
      id: 'ses-1',
      topicId: 'phy-kinematics-metro',
      minutes: 25.4,
      accuracy: 88.2,
      date: '2026-12-02',
      note: 'Good'
    });
    expect(ok.valid).toBe(true);
    expect(ok.data.minutes).toBe(25);
  });

  test('validateFlashcard validates required prompt/back and normalizes SM-2 defaults', () => {
    expect(validateFlashcard(null).valid).toBe(false);
    expect(validateFlashcard({ topicId: '', front: 'a', back: 'b' }).errors.length).toBe(3);

    const ok = validateFlashcard({
      topicId: 'math-trig-sinhagad',
      front: 'tan 45?',
      back: '1.0',
      dueDate: '2026-12-05'
    });
    expect(ok.valid).toBe(true);
    expect(ok.data.dueDate).toBe('2026-12-05');

    const fallbackDate = validateFlashcard({
      topicId: 'math-trig-sinhagad',
      front: 'sin 30?',
      back: '0.5',
      dueDate: 'bad'
    });
    expect(fallbackDate.data.dueDate).toBe('2026-12-02');
  });

  test('validatePreferences enforces goal bounds and normalizes locale/language', () => {
    expect(validatePreferences(null).valid).toBe(false);
    expect(validatePreferences({ dailyGoalMinutes: 5 }).valid).toBe(false);
    const ok = validatePreferences({
      studentName: '  ',
      locale: 'unknown',
      languageAid: 'unknown',
      dailyGoalMinutes: 45
    });
    expect(ok.valid).toBe(true);
    expect(ok.data).toEqual({
      studentName: 'Learner',
      locale: 'pune',
      languageAid: 'mr',
      dailyGoalMinutes: 45
    });

    const explicit = validatePreferences({
      studentName: 'Ananya',
      locale: 'ncert',
      languageAid: 'hi'
    });
    expect(explicit.data.locale).toBe('ncert');
    expect(explicit.data.languageAid).toBe('hi');
  });

  test('validateTutorRequest validates topicId and defaults enums', () => {
    expect(validateTutorRequest(null).valid).toBe(false);
    expect(validateTutorRequest({ topicId: '' }).valid).toBe(false);
    expect(
      validateTutorRequest({
        topicId: 'phy-ohms-law-grid',
        tier: 'analogy',
        difficulty: 'challenge',
        locale: 'olympiad',
        languageAid: 'hi'
      }).data
    ).toMatchObject({
      topicId: 'phy-ohms-law-grid',
      tier: 'analogy',
      difficulty: 'challenge',
      locale: 'olympiad',
      languageAid: 'hi'
    });
    expect(validateTutorRequest({ topicId: 'phy-ohms-law-grid' }).data.tier).toBe('nudge');
  });
});
