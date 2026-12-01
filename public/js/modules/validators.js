/**
 * VidyaSutra - Input Validation & Sanitization Guards
 * Validates all student records, flashcards, and tutor requests.
 */

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const ALLOWED_LOCALES = new Set(['pune', 'ncert', 'olympiad']);
const ALLOWED_LANGS = new Set(['en', 'mr', 'hi']);
const ALLOWED_TIERS = new Set(['nudge', 'analogy', 'worked_example', 'mastery_check']);
const ALLOWED_DIFFICULTIES = new Set(['foundation', 'standard', 'challenge']);

/**
 * Normalizes and trims plain text without interpreting HTML.
 * @param {*} value
 * @param {number} maxLen
 * @returns {string}
 */
export function sanitizeText(value, maxLen = 200) {
  if (typeof value !== 'string') {
    return '';
  }
  return value
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .trim()
    .slice(0, maxLen);
}

/**
 * Checks whether a YYYY-MM-DD string represents a valid calendar date.
 * @param {string} dateStr
 * @returns {boolean}
 */
export function isValidIsoDate(dateStr) {
  if (typeof dateStr !== 'string' || !ISO_DATE_RE.test(dateStr)) {
    return false;
  }
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

/**
 * Generates or preserves a safe record identifier.
 * @param {*} id
 * @param {string} prefix
 * @returns {string}
 */
export function normalizeId(id, prefix = 'rec') {
  if (typeof id === 'string' && /^[a-zA-Z0-9_-]{3,40}$/.test(id.trim())) {
    return id.trim();
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function inRange(num, min, max) {
  return Number.isFinite(num) && num >= min && num <= max;
}

function pickAllowed(value, allowedSet, fallback) {
  return allowedSet.has(value) ? value : fallback;
}

/**
 * Validates a logged study session.
 * @param {object} input
 * @returns {{valid: boolean, errors: string[], data?: object}}
 */
export function validateStudySession(input) {
  if (!input || typeof input !== 'object') {
    return { valid: false, errors: ['Study session must be an object.'] };
  }
  const topicId = sanitizeText(input.topicId, 60);
  const minutes = Number(input.minutes);
  const accuracy = Number(input.accuracy);
  const date = sanitizeText(input.date, 10);

  const errors = [];
  if (!topicId) errors.push('Topic ID is required.');
  if (!inRange(minutes, 1, 480)) errors.push('Minutes must be between 1 and 480.');
  if (!inRange(accuracy, 0, 100)) errors.push('Accuracy must be between 0 and 100.');
  if (!isValidIsoDate(date)) errors.push('Date must be a valid YYYY-MM-DD date.');

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    errors: [],
    data: {
      id: normalizeId(input.id, 'ses'),
      topicId,
      minutes: Math.round(minutes),
      accuracy: Math.round(accuracy),
      date,
      note: sanitizeText(input.note || '', 160)
    }
  };
}

function buildFlashcardRecord(input, topicId, front, back) {
  return {
    id: normalizeId(input.id, 'card'),
    topicId,
    front,
    back,
    bilingualHint: sanitizeText(input.bilingualHint || '', 120),
    intervalDays: Math.max(0, Number(input.intervalDays) || 0),
    easeFactor: Math.max(1.3, Number(input.easeFactor) || 2.5),
    repetitions: Math.max(0, Number(input.repetitions) || 0),
    dueDate: isValidIsoDate(input.dueDate) ? input.dueDate : '2026-12-02'
  };
}

/**
 * Validates a flashcard object.
 * @param {object} input
 * @returns {{valid: boolean, errors: string[], data?: object}}
 */
export function validateFlashcard(input) {
  if (!input || typeof input !== 'object') {
    return { valid: false, errors: ['Flashcard must be an object.'] };
  }
  const topicId = sanitizeText(input.topicId, 60);
  const front = sanitizeText(input.front, 180);
  const back = sanitizeText(input.back, 300);

  const errors = [];
  if (!topicId) errors.push('Topic ID is required.');
  if (front.length < 2) errors.push('Prompt side must be at least 2 characters.');
  if (back.length < 2) errors.push('Answer side must be at least 2 characters.');

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    errors: [],
    data: buildFlashcardRecord(input, topicId, front, back)
  };
}

/**
 * Validates student learning preferences.
 * @param {object} input
 * @returns {{valid: boolean, errors: string[], data?: object}}
 */
export function validatePreferences(input) {
  if (!input || typeof input !== 'object') {
    return { valid: false, errors: ['Preferences must be an object.'] };
  }
  const dailyGoalMinutes = Number(input.dailyGoalMinutes ?? 30);
  if (!inRange(dailyGoalMinutes, 10, 360)) {
    return { valid: false, errors: ['Daily goal must be between 10 and 360 minutes.'] };
  }
  return {
    valid: true,
    errors: [],
    data: {
      studentName: sanitizeText(input.studentName || 'Learner', 40) || 'Learner',
      locale: pickAllowed(input.locale, ALLOWED_LOCALES, 'pune'),
      languageAid: pickAllowed(input.languageAid, ALLOWED_LANGS, 'mr'),
      dailyGoalMinutes: Math.round(dailyGoalMinutes)
    }
  };
}

/**
 * Validates a tutor API request payload.
 * @param {object} input
 * @returns {{valid: boolean, errors: string[], data?: object}}
 */
export function validateTutorRequest(input) {
  if (!input || typeof input !== 'object') {
    return { valid: false, errors: ['Request payload must be an object.'] };
  }
  const topicId = sanitizeText(input.topicId, 60);
  if (!topicId) {
    return { valid: false, errors: ['topicId is required.'] };
  }
  return {
    valid: true,
    errors: [],
    data: {
      topicId,
      question: sanitizeText(input.question || '', 300),
      tier: pickAllowed(input.tier, ALLOWED_TIERS, 'nudge'),
      difficulty: pickAllowed(input.difficulty, ALLOWED_DIFFICULTIES, 'standard'),
      locale: pickAllowed(input.locale, ALLOWED_LOCALES, 'pune'),
      languageAid: pickAllowed(input.languageAid, ALLOWED_LANGS, 'mr')
    }
  };
}
