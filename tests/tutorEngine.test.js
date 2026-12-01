import {
  buildSocraticTurn,
  getNextScaffoldTier,
  getAdaptiveQuizOrder,
  evaluateQuizAnswer,
  computeVisualSimulation
} from '../public/js/modules/tutorEngine.js';
import { getTopicById } from '../public/js/modules/curriculum.js';

describe('Socratic Adaptive Tutor & Visual Simulation Engine', () => {
  test('buildSocraticTurn handles unknown topic and all scaffolding tiers/difficulties', () => {
    expect(buildSocraticTurn({ topicId: 'missing' }).ok).toBe(false);
    expect(buildSocraticTurn().ok).toBe(false);

    const foundationNudge = buildSocraticTurn({
      topicId: 'phy-kinematics-metro',
      question: 'Why braking?',
      tier: 'nudge',
      difficulty: 'foundation',
      locale: 'pune',
      languageAid: 'mr'
    });
    expect(foundationNudge.ok).toBe(true);
    expect(foundationNudge.response.message).toContain('SI units');

    const challengeNudge = buildSocraticTurn({
      topicId: 'phy-kinematics-metro',
      tier: 'nudge',
      difficulty: 'challenge',
      locale: 'unknown'
    });
    expect(challengeNudge.response.locale).toBe('pune');
    expect(challengeNudge.response.message).toContain('Challenge prompt');

    const stdNudge = buildSocraticTurn({
      topicId: 'phy-kinematics-metro',
      tier: 'unknown-tier',
      difficulty: 'standard'
    });
    expect(stdNudge.response.tier).toBe('nudge');

    expect(
      buildSocraticTurn({
        topicId: 'phy-kinematics-metro',
        tier: 'analogy',
        difficulty: 'foundation',
        locale: 'ncert'
      }).response.message
    ).toContain('Simple Everyday Picture');

    expect(
      buildSocraticTurn({
        topicId: 'phy-kinematics-metro',
        tier: 'analogy',
        difficulty: 'challenge',
        locale: 'olympiad'
      }).response.message
    ).toContain('Systems Engineering Lens');

    expect(
      buildSocraticTurn({
        topicId: 'phy-kinematics-metro',
        tier: 'analogy',
        difficulty: 'standard'
      }).response.message
    ).toContain('Real-World Bridge');

    expect(
      buildSocraticTurn({
        topicId: 'phy-kinematics-metro',
        tier: 'worked_example'
      }).response.message
    ).toContain('Worked Step-by-Step');

    expect(
      buildSocraticTurn({
        topicId: 'phy-kinematics-metro',
        tier: 'mastery_check',
        difficulty: 'challenge'
      }).response.message
    ).toContain('Quick Check (challenge)');

    expect(
      buildSocraticTurn({
        topicId: 'phy-kinematics-metro',
        tier: 'mastery_check',
        difficulty: 'nonexistent'
      }).response.message
    ).toContain('Quick Check');
  });

  test('getNextScaffoldTier progresses cleanly and caps at mastery_check', () => {
    expect(getNextScaffoldTier('nudge')).toBe('analogy');
    expect(getNextScaffoldTier('analogy')).toBe('worked_example');
    expect(getNextScaffoldTier('worked_example')).toBe('mastery_check');
    expect(getNextScaffoldTier('mastery_check')).toBe('mastery_check');
    expect(getNextScaffoldTier('invalid')).toBe('mastery_check');
  });

  test('getAdaptiveQuizOrder prioritizes calibrated difficulty first', () => {
    expect(getAdaptiveQuizOrder(null, 50)).toEqual([]);
    const topic = getTopicById('phy-kinematics-metro');
    expect(getAdaptiveQuizOrder(topic, 20)[0].difficulty).toBe('foundation');
    expect(getAdaptiveQuizOrder(topic, 90)[0].difficulty).toBe('challenge');
  });

  test('evaluateQuizAnswer handles invalid, correct, and wrong answers', () => {
    expect(evaluateQuizAnswer(null, 0).valid).toBe(false);
    const q = getTopicById('phy-kinematics-metro').quiz[0];
    expect(evaluateQuizAnswer(q, 99).valid).toBe(false);
    expect(evaluateQuizAnswer(q, q.answerIndex)).toMatchObject({
      valid: true,
      correct: true,
      scoreDelta: 15
    });
    expect(evaluateQuizAnswer(q, 0)).toMatchObject({
      valid: true,
      correct: false,
      scoreDelta: -5
    });
  });

  test('computeVisualSimulation covers all 6 multimodal diagrams and fallback', () => {
    expect(computeVisualSimulation('motion-graph', 2).metricValue).toContain('20.0 m/s');
    expect(computeVisualSimulation('trig-triangle', 45).metricValue).toBe('40.0 m');
    expect(computeVisualSimulation('ohms-circuit', 6).metricValue).toBe('4.00 A');
    expect(computeVisualSimulation('photosynthesis-flow', 90).summary).toContain('CO2 supply');
    expect(computeVisualSimulation('photosynthesis-flow', 40).summary).toContain('steadily');
    expect(computeVisualSimulation('binary-search-steps', 256).metricValue).toBe('9 steps');
    expect(computeVisualSimulation('watershed-balance', 100).metricValue).toContain('61,200 L');
    expect(computeVisualSimulation('unknown-type', 0).headline).toBe('Interactive Concept Canvas');
  });
});
