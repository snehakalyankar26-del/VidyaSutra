import {
  clampPercent,
  getMasteryStatus,
  calculateTopicMastery,
  calculateOverallReadiness,
  selectAdaptiveDifficulty,
  addDaysIso,
  scheduleSm2Review,
  getDueFlashcards,
  calculateStudyStreak,
  estimateMasteryDays
} from '../public/js/modules/mastery.js';

describe('Mastery & SM-2 Spaced Repetition Engine', () => {
  test('clampPercent handles NaN, Infinity, negative, and >100 values', () => {
    expect(clampPercent(NaN)).toBe(0);
    expect(clampPercent(Infinity)).toBe(0);
    expect(clampPercent('50')).toBe(0);
    expect(clampPercent(-12)).toBe(0);
    expect(clampPercent(140)).toBe(100);
    expect(clampPercent(74.6)).toBe(75);
  });

  test('getMasteryStatus returns accessible thresholds', () => {
    expect(getMasteryStatus(85).code).toBe('mastered');
    expect(getMasteryStatus(65).code).toBe('developing');
    expect(getMasteryStatus(25).code).toBe('needs_focus');
  });

  test('calculateTopicMastery computes weighted average and handles edge inputs', () => {
    expect(calculateTopicMastery(null, 'a')).toBe(0);
    expect(calculateTopicMastery([], '')).toBe(0);
    const sessions = [
      null,
      { topicId: 'other', minutes: 20, accuracy: 100 },
      { topicId: 'phy', minutes: 30, accuracy: 80 },
      { topicId: 'phy', minutes: 0, accuracy: 'bad' }
    ];
    expect(calculateTopicMastery(sessions, 'phy')).toBe(75);
    expect(calculateTopicMastery([{ topicId: 'x', minutes: 10, accuracy: 50 }], 'y')).toBe(0);
  });

  test('calculateOverallReadiness handles empty and populated topic lists', () => {
    expect(calculateOverallReadiness([], [])).toEqual({
      overallPercent: 0,
      masteredCount: 0,
      totalTopics: 0,
      weakestTopicId: null,
      byTopic: {}
    });

    const topics = [{ id: 't1' }, { id: 't2' }];
    const sessions = [
      { topicId: 't1', minutes: 20, accuracy: 90 },
      { topicId: 't2', minutes: 20, accuracy: 40 }
    ];
    const res = calculateOverallReadiness(topics, sessions);
    expect(res.overallPercent).toBe(65);
    expect(res.masteredCount).toBe(1);
    expect(res.weakestTopicId).toBe('t2');
  });

  test('selectAdaptiveDifficulty calibrates foundation, standard, and challenge', () => {
    expect(selectAdaptiveDifficulty(20)).toBe('foundation');
    expect(selectAdaptiveDifficulty(60)).toBe('standard');
    expect(selectAdaptiveDifficulty(92)).toBe('challenge');
  });

  test('addDaysIso handles leap years and invalid fallbacks', () => {
    expect(addDaysIso('2024-02-28', 1)).toBe('2024-02-29');
    expect(addDaysIso('2026-02-28', 1)).toBe('2026-03-01');
    expect(addDaysIso('invalid', 'bad')).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  test('scheduleSm2Review progresses intervals for Again, Hard, Good, and Easy', () => {
    const again = scheduleSm2Review(
      { easeFactor: 1.4, repetitions: 3, intervalDays: 12 },
      0,
      '2026-12-02'
    );
    expect(again.repetitions).toBe(0);
    expect(again.intervalDays).toBe(1);
    expect(again.easeFactor).toBe(1.3);

    const rep1 = scheduleSm2Review({}, 2, '2026-12-02');
    expect(rep1.repetitions).toBe(1);
    expect(rep1.intervalDays).toBe(1);

    const rep2Hard = scheduleSm2Review(rep1, 1, '2026-12-03');
    expect(rep2Hard.repetitions).toBe(2);
    expect(rep2Hard.intervalDays).toBe(6);

    const rep3Easy = scheduleSm2Review(rep2Hard, 3, '2026-12-09');
    expect(rep3Easy.repetitions).toBe(3);
    expect(rep3Easy.intervalDays).toBeGreaterThan(6);
    expect(scheduleSm2Review().repetitions).toBe(1);
    expect(scheduleSm2Review(null, undefined, '2026-12-02').repetitions).toBe(1);
    expect(scheduleSm2Review({}, 'not-a-number', '2026-12-02').repetitions).toBe(0);
  });

  test('getDueFlashcards filters due items safely', () => {
    expect(getDueFlashcards(null, '2026-12-02')).toEqual([]);
    const cards = [
      null,
      { id: '1', dueDate: '2026-12-01' },
      { id: '2', dueDate: '2026-12-05' },
      { id: '3' }
    ];
    expect(getDueFlashcards(cards, '2026-12-02').map((c) => c.id)).toEqual(['1', '3']);
    expect(getDueFlashcards(cards, '').length).toBe(3);
  });

  test('calculateStudyStreak counts consecutive days including yesterday grace', () => {
    expect(calculateStudyStreak([], '2026-12-02')).toBe(0);
    expect(calculateStudyStreak([{ date: 'bad' }], '2026-12-02')).toBe(0);
    const streakToday = [{ date: '2026-12-02' }, { date: '2026-12-01' }, { date: '2026-11-30' }];
    expect(calculateStudyStreak(streakToday, '2026-12-02')).toBe(3);
    expect(calculateStudyStreak([{ date: '2026-12-01' }], '2026-12-02')).toBe(1);
  });

  test('estimateMasteryDays estimates days remaining and handles empty topics', () => {
    expect(estimateMasteryDays([], [])).toBe(0);
    const topics = [{ id: 'a' }, { id: 'b' }];
    const sessions = [{ topicId: 'a', minutes: 30, accuracy: 90 }];
    expect(estimateMasteryDays(topics, sessions, 30)).toBe(2);
    expect(estimateMasteryDays(topics, sessions, 0)).toBe(2);
  });
});
