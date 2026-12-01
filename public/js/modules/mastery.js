/**
 * VidyaSutra - Mastery, Spaced Repetition (SM-2) & Study Analytics Engine
 * All functions are pure, single-pass O(n), and deterministic.
 */

const DAY_MS = 86400000;

/**
 * Clamps a numeric score into [0, 100].
 * @param {number} value
 * @returns {number}
 */
export function clampPercent(value) {
  if (typeof value !== 'number' || Number.isNaN(value) || !Number.isFinite(value)) {
    return 0;
  }
  return Math.max(0, Math.min(100, Math.round(value)));
}

/**
 * Returns a mastery status tag and accessible label.
 * @param {number} score
 * @returns {{code: 'mastered'|'developing'|'needs_focus', label: string, icon: string}}
 */
export function getMasteryStatus(score) {
  const pct = clampPercent(score);
  if (pct >= 80) {
    return { code: 'mastered', label: 'Mastered', icon: '✅' };
  }
  if (pct >= 50) {
    return { code: 'developing', label: 'Developing', icon: '⚠️' };
  }
  return { code: 'needs_focus', label: 'Needs Focus', icon: '🎯' };
}

function getSessionContribution(session) {
  const accuracy = typeof session.accuracy === 'number' ? clampPercent(session.accuracy) : 60;
  const rawMinutes =
    typeof session.minutes === 'number' && session.minutes > 0 ? session.minutes : 10;
  const weight = Math.min(60, rawMinutes);
  return { accuracy, weight };
}

/**
 * Computes mastery percentage (0-100) for one topic from study sessions and quiz accuracy.
 * Single-pass O(n) aggregation.
 * @param {Array} sessions
 * @param {string} topicId
 * @returns {number}
 */
export function calculateTopicMastery(sessions, topicId) {
  if (!Array.isArray(sessions) || typeof topicId !== 'string' || !topicId) {
    return 0;
  }
  let weightedScore = 0;
  let totalWeight = 0;

  for (const session of sessions) {
    if (!session || session.topicId !== topicId) {
      continue;
    }
    const { accuracy, weight } = getSessionContribution(session);
    weightedScore += accuracy * weight;
    totalWeight += weight;
  }

  if (totalWeight === 0) {
    return 0;
  }
  return clampPercent(weightedScore / totalWeight);
}

/**
 * Computes overall readiness across all curriculum topics in a single pass.
 * @param {Array} topics
 * @param {Array} sessions
 * @returns {{overallPercent: number, masteredCount: number, totalTopics: number, weakestTopicId: string|null, byTopic: object}}
 */
export function calculateOverallReadiness(topics, sessions) {
  if (!Array.isArray(topics) || topics.length === 0) {
    return {
      overallPercent: 0,
      masteredCount: 0,
      totalTopics: 0,
      weakestTopicId: null,
      byTopic: {}
    };
  }

  const byTopic = {};
  let sum = 0;
  let masteredCount = 0;
  let weakestTopicId = topics[0].id;
  let lowestScore = 101;

  for (const topic of topics) {
    const score = calculateTopicMastery(sessions, topic.id);
    byTopic[topic.id] = score;
    sum += score;
    if (score >= 80) {
      masteredCount += 1;
    }
    if (score < lowestScore) {
      lowestScore = score;
      weakestTopicId = topic.id;
    }
  }

  return {
    overallPercent: clampPercent(sum / topics.length),
    masteredCount,
    totalTopics: topics.length,
    weakestTopicId,
    byTopic
  };
}

/**
 * Selects adaptive tutor/quiz difficulty from mastery score.
 * @param {number} masteryScore
 * @returns {'foundation'|'standard'|'challenge'}
 */
export function selectAdaptiveDifficulty(masteryScore) {
  const score = clampPercent(masteryScore);
  if (score < 50) {
    return 'foundation';
  }
  if (score < 80) {
    return 'standard';
  }
  return 'challenge';
}

/**
 * Adds days to a YYYY-MM-DD date string safely in UTC.
 * @param {string} isoDate
 * @param {number} days
 * @returns {string}
 */
export function addDaysIso(isoDate, days) {
  const base =
    typeof isoDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(isoDate)
      ? Date.parse(`${isoDate}T00:00:00Z`)
      : Date.now();
  const safeDays = typeof days === 'number' && Number.isFinite(days) ? Math.round(days) : 0;
  return new Date(base + safeDays * DAY_MS).toISOString().slice(0, 10);
}

function computeNextInterval(nextReps, prevInterval, prevEase, quality) {
  let interval = 1;
  if (nextReps === 2) {
    interval = 6;
  } else if (nextReps > 2) {
    interval = Math.max(1, Math.round(prevInterval * prevEase));
  }
  if (quality === 3 && nextReps >= 2) {
    return Math.round(interval * 1.2);
  }
  return interval;
}

function extractSm2State(cardState) {
  const safe = cardState && typeof cardState === 'object' ? cardState : {};
  return {
    prevEase: typeof safe.easeFactor === 'number' ? safe.easeFactor : 2.5,
    prevReps: typeof safe.repetitions === 'number' ? safe.repetitions : 0,
    prevInterval: typeof safe.intervalDays === 'number' ? safe.intervalDays : 0
  };
}

function getEaseDelta(quality) {
  if (quality === 3) return 0.15;
  if (quality === 2) return 0.0;
  return -0.15;
}

/**
 * Runs a simplified SM-2 spaced-repetition update.
 * Quality scale: 0 = Again, 1 = Hard, 2 = Good, 3 = Easy.
 * @param {{intervalDays?: number, easeFactor?: number, repetitions?: number}} cardState
 * @param {number} quality
 * @param {string} todayIso
 * @returns {{intervalDays: number, easeFactor: number, repetitions: number, dueDate: string}}
 */
export function scheduleSm2Review(cardState = {}, quality = 2, todayIso = '2026-12-02') {
  const { prevEase, prevReps, prevInterval } = extractSm2State(cardState);
  const q = Math.max(0, Math.min(3, Math.round(Number(quality) || 0)));

  if (q === 0) {
    return {
      intervalDays: 1,
      easeFactor: Math.max(1.3, Number((prevEase - 0.2).toFixed(2))),
      repetitions: 0,
      dueDate: addDaysIso(todayIso, 1)
    };
  }

  const nextReps = prevReps + 1;
  const nextInterval = computeNextInterval(nextReps, prevInterval, prevEase, q);
  const nextEase = Math.max(1.3, Number((prevEase + getEaseDelta(q)).toFixed(2)));

  return {
    intervalDays: nextInterval,
    easeFactor: nextEase,
    repetitions: nextReps,
    dueDate: addDaysIso(todayIso, nextInterval)
  };
}

/**
 * Counts flashcards due on or before todayIso in O(n).
 * @param {Array} flashcards
 * @param {string} todayIso
 * @returns {Array}
 */
export function getDueFlashcards(flashcards, todayIso) {
  if (!Array.isArray(flashcards)) {
    return [];
  }
  const cutoff = typeof todayIso === 'string' && todayIso ? todayIso : '9999-12-31';
  return flashcards.filter((card) => card && (!card.dueDate || card.dueDate <= cutoff));
}

/**
 * Calculates consecutive study days ending on or before todayIso.
 * @param {Array} sessions
 * @param {string} todayIso
 * @returns {number}
 */
export function calculateStudyStreak(sessions, todayIso) {
  if (!Array.isArray(sessions) || sessions.length === 0) {
    return 0;
  }
  const daySet = new Set();
  for (const s of sessions) {
    if (s && typeof s.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s.date)) {
      daySet.add(s.date);
    }
  }
  if (daySet.size === 0) {
    return 0;
  }

  let cursor = daySet.has(todayIso) ? todayIso : addDaysIso(todayIso, -1);
  let streak = 0;
  while (daySet.has(cursor)) {
    streak += 1;
    cursor = addDaysIso(cursor, -1);
  }
  return streak;
}

/**
 * Estimates days needed to reach 80% mastery across remaining topics.
 * @param {Array} topics
 * @param {Array} sessions
 * @param {number} dailyMinutes
 * @returns {number}
 */
export function estimateMasteryDays(topics, sessions, dailyMinutes = 30) {
  if (!Array.isArray(topics) || topics.length === 0) {
    return 0;
  }
  const safeDaily = Math.max(10, Number(dailyMinutes) || 30);
  const readiness = calculateOverallReadiness(topics, sessions);
  let gapMinutes = 0;

  for (const topic of topics) {
    const score = readiness.byTopic[topic.id] || 0;
    if (score < 80) {
      gapMinutes += Math.ceil((80 - score) * 0.75);
    }
  }
  return Math.ceil(gapMinutes / safeDaily);
}
