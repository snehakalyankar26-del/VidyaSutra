/**
 * VidyaSutra - Rule-Based Learning Insights Engine
 * Generates actionable, privacy-first insights in a single O(n) pass.
 */

import {
  calculateOverallReadiness,
  calculateStudyStreak,
  getDueFlashcards,
  estimateMasteryDays
} from './mastery.js';

function buildReadinessInsight(topics, sessions, readiness, dailyGoal) {
  if (sessions.length === 0) {
    return {
      type: 'info',
      title: 'Start Your Adaptive Path',
      message:
        'Try one Socratic Tutor session or load the Pune Student sample dataset to unlock tailored mastery insights.'
    };
  }
  const daysLeft = estimateMasteryDays(topics, sessions, dailyGoal);
  return {
    type: readiness.overallPercent >= 80 ? 'success' : 'info',
    title: 'Curriculum Readiness',
    message: `Overall mastery is ${readiness.overallPercent}% (${readiness.masteredCount}/${readiness.totalTopics} topics mastered). Estimated ${daysLeft} days to 80%+ across all topics at ${dailyGoal} min/day.`
  };
}

function buildWeakTopicInsight(topics, readiness) {
  if (!readiness.weakestTopicId || !Array.isArray(topics)) {
    return null;
  }
  const weakTopic = topics.find((t) => t.id === readiness.weakestTopicId);
  const weakScore = readiness.byTopic[readiness.weakestTopicId] || 0;
  if (!weakTopic || weakScore >= 80) {
    return null;
  }
  return {
    type: 'warning',
    title: 'Priority Focus Topic',
    message: `"${weakTopic.title}" is at ${weakScore}% mastery. Open its ${weakTopic.visualAid.label} for a multimodal walkthrough.`
  };
}

function buildDueCardsInsight(dueCards) {
  if (dueCards.length === 0) {
    return null;
  }
  const noun = dueCards.length === 1 ? 'flashcard' : 'flashcards';
  return {
    type: 'warning',
    title: 'Spaced Repetition Due',
    message: `${dueCards.length} bilingual ${noun} due today for optimal long-term retention.`
  };
}

function buildStreakInsight(streak) {
  if (streak <= 0) {
    return null;
  }
  return {
    type: 'success',
    title: 'Active Study Streak',
    message: `You have maintained a ${streak}-day consecutive learning streak. Keep your momentum steady!`
  };
}

/**
 * Produces prioritized educational insights from learner state.
 * @param {object} state
 * @param {Array} topics
 * @param {string} todayIso
 * @returns {Array<{type: 'success'|'warning'|'info', title: string, message: string}>}
 */
export function generateLearningInsights(state, topics, todayIso = '2026-12-02') {
  const safeState = state && typeof state === 'object' ? state : {};
  const sessions = Array.isArray(safeState.sessions) ? safeState.sessions : [];
  const flashcards = Array.isArray(safeState.flashcards) ? safeState.flashcards : [];
  const dailyGoal = Number(safeState.preferences?.dailyGoalMinutes) || 30;

  const readiness = calculateOverallReadiness(topics, sessions);
  const streak = calculateStudyStreak(sessions, todayIso);
  const dueCards = getDueFlashcards(flashcards, todayIso);

  return [
    buildReadinessInsight(topics, sessions, readiness, dailyGoal),
    buildWeakTopicInsight(topics, readiness),
    buildDueCardsInsight(dueCards),
    buildStreakInsight(streak)
  ].filter(Boolean);
}
