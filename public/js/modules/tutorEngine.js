/**
 * VidyaSutra - Socratic Adaptive Tutor & Visual Simulation Math Engine
 * Runs 100% deterministically offline with optional server Gemini enrichment.
 */

import { getTopicById, getLocalisedTerm } from './curriculum.js';
import { selectAdaptiveDifficulty } from './mastery.js';

const TIER_BUILDERS = {
  nudge: buildNudgeMessage,
  analogy: buildAnalogyMessage,
  worked_example: buildWorkedExample,
  mastery_check: buildMasteryCheck
};

function buildNudgeMessage(topic, difficulty, _locale, question) {
  const focusPrompt = question
    ? `Regarding "${question}", start with the core relationship: ${topic.formula}.`
    : `Let us unpack "${topic.title}" step by step using ${topic.formula}.`;
  if (difficulty === 'foundation') {
    return `${focusPrompt} Hint: identify the known quantities first and check their SI units before substituting.`;
  }
  if (difficulty === 'challenge') {
    return `${focusPrompt} Challenge prompt: what boundary condition causes the output to double or drop to zero?`;
  }
  return `${focusPrompt} Ask yourself which variable is independent and how changing it shifts the outcome.`;
}

function buildAnalogyMessage(topic, difficulty, locale) {
  const contextText = topic.localContext[locale];
  const levelTag =
    difficulty === 'foundation'
      ? 'Simple Everyday Picture'
      : difficulty === 'challenge'
        ? 'Systems Engineering Lens'
        : 'Real-World Bridge';
  return `${levelTag}: ${contextText} Notice how ${topic.objectives[0].toLowerCase()}`;
}

function buildWorkedExample(topic, _difficulty) {
  const sampleQ = topic.quiz[0];
  return `Worked Step-by-Step: Consider "${sampleQ.prompt}" -> ${sampleQ.explanation}`;
}

function buildMasteryCheck(topic, difficulty) {
  const target = topic.quiz.find((q) => q.difficulty === difficulty) || topic.quiz[0];
  return `Quick Check (${target.difficulty}): ${target.prompt} (Try solving before revealing options in the Practice Studio!)`;
}

/**
 * Generates an adaptive Socratic tutor response for a topic and learner context.
 * @param {{topicId: string, question?: string, tier?: string, difficulty?: string, locale?: string, languageAid?: string}} params
 * @returns {{ok: boolean, error?: string, response?: object}}
 */
export function buildSocraticTurn(params = {}) {
  const topic = getTopicById(params.topicId);
  if (!topic) {
    return { ok: false, error: 'Selected curriculum topic was not found.' };
  }

  const tier = TIER_BUILDERS[params.tier] ? params.tier : 'nudge';
  const difficulty = params.difficulty || 'standard';
  const locale = topic.localContext[params.locale] ? params.locale : 'pune';
  const languageAid = params.languageAid || 'mr';
  const builder = TIER_BUILDERS[tier];

  return {
    ok: true,
    response: {
      topicId: topic.id,
      title: topic.title,
      bilingualTerm: getLocalisedTerm(topic, languageAid),
      tier,
      difficulty,
      locale,
      formula: topic.formula,
      message: builder(topic, difficulty, locale, params.question || ''),
      nextTier: getNextScaffoldTier(tier),
      prerequisites: topic.prerequisites
    }
  };
}

/**
 * Suggests the next progressive scaffolding tier.
 * @param {string} currentTier
 * @returns {string}
 */
export function getNextScaffoldTier(currentTier) {
  const order = ['nudge', 'analogy', 'worked_example', 'mastery_check'];
  const idx = order.indexOf(currentTier);
  if (idx === -1 || idx === order.length - 1) {
    return 'mastery_check';
  }
  return order[idx + 1];
}

/**
 * Orders quiz questions so the best-matched difficulty appears first.
 * @param {object} topic
 * @param {number} masteryScore
 * @returns {Array}
 */
export function getAdaptiveQuizOrder(topic, masteryScore) {
  if (!topic || !Array.isArray(topic.quiz)) {
    return [];
  }
  const targetDiff = selectAdaptiveDifficulty(masteryScore);
  const matching = topic.quiz.filter((q) => q.difficulty === targetDiff);
  const others = topic.quiz.filter((q) => q.difficulty !== targetDiff);
  return [...matching, ...others];
}

/**
 * Evaluates a learner's answer and returns diagnostic feedback.
 * @param {object} question
 * @param {number} selectedIndex
 * @returns {{valid: boolean, correct: boolean, scoreDelta: number, feedback: string}}
 */
export function evaluateQuizAnswer(question, selectedIndex) {
  if (!question || !Array.isArray(question.options) || question.options.length === 0) {
    return { valid: false, correct: false, scoreDelta: 0, feedback: 'Invalid question.' };
  }
  const idx = Number(selectedIndex);
  if (!Number.isInteger(idx) || idx < 0 || idx >= question.options.length) {
    return { valid: false, correct: false, scoreDelta: 0, feedback: 'Select a valid option.' };
  }

  const correct = idx === question.answerIndex;
  return {
    valid: true,
    correct,
    scoreDelta: correct ? 15 : -5,
    feedback: correct
      ? `Correct! ${question.explanation}`
      : `Not quite. ${question.misconception} Correct concept: ${question.explanation}`
  };
}

/**
 * Computes interactive multimodal simulation readout for a topic parameter.
 * @param {string} visualType
 * @param {number} paramValue
 * @returns {{headline: string, metricLabel: string, metricValue: string, summary: string}}
 */
export function computeVisualSimulation(visualType, paramValue) {
  const val = Number(paramValue) || 0;
  const calculators = {
    'motion-graph': () => ({
      headline: `Pune Metro Acceleration: ${val} m/s^2`,
      metricLabel: 'Speed after 10 s',
      metricValue: `${(val * 10).toFixed(1)} m/s (${(val * 36).toFixed(0)} km/h)`,
      summary: `Displacement in 10 s = ${(0.5 * val * 100).toFixed(1)} m`
    }),
    'trig-triangle': () => {
      const rad = (val * Math.PI) / 180;
      const height = 40 * Math.tan(rad);
      return {
        headline: `Sinhagad Clinometer Angle: ${val} deg`,
        metricLabel: 'Fort Height (40 m base)',
        metricValue: `${height.toFixed(1)} m`,
        summary: `tan(${val} deg) = ${Math.tan(rad).toFixed(2)}`
      };
    },
    'ohms-circuit': () => {
      const safeR = Math.max(1, val);
      const current = 24 / safeR;
      return {
        headline: `24 V Solar Study Lamp Circuit`,
        metricLabel: 'Loop Current (I = 24/R)',
        metricValue: `${current.toFixed(2)} A`,
        summary: `Power Dissipated = ${(24 * current).toFixed(1)} W`
      };
    },
    'photosynthesis-flow': () => ({
      headline: `Sahyadri Canopy Light: ${val}%`,
      metricLabel: 'Relative Glucose Output',
      metricValue: `${Math.min(100, Math.round(val * 0.95))}%`,
      summary:
        val >= 80
          ? 'CO2 supply starts limiting peak rate.'
          : 'Rate rises steadily with photon flux.'
    }),
    'binary-search-steps': () => {
      const safeN = Math.max(1, Math.round(val));
      const steps = Math.floor(Math.log2(safeN)) + 1;
      return {
        headline: `Library Catalog Size: ${safeN} books`,
        metricLabel: 'Worst-Case Comparisons',
        metricValue: `${steps} steps`,
        summary: `Linear scan needs ${safeN} steps (${Math.round(safeN / steps)}x slower).`
      };
    },
    'watershed-balance': () => {
      const liters = Math.round(val * 720 * 0.85);
      return {
        headline: `Pune Monsoon Roof Area: ${val} m^2`,
        metricLabel: 'Annual Harvested Water',
        metricValue: `${liters.toLocaleString('en-US')} L`,
        summary: `Supplies ~${Math.round(liters / 135)} person-days of clean water.`
      };
    }
  };

  const fn = calculators[visualType];
  if (!fn) {
    return {
      headline: 'Interactive Concept Canvas',
      metricLabel: 'Parameter',
      metricValue: String(val),
      summary: 'Adjust the slider to inspect live educational output.'
    };
  }
  return fn();
}
