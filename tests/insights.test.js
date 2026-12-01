import { generateLearningInsights } from '../public/js/modules/insights.js';
import { getCurriculumTopics } from '../public/js/modules/curriculum.js';

describe('Rule-Based Learning Insights Engine', () => {
  const topics = getCurriculumTopics();

  test('prompts onboarding when no sessions exist and handles empty topics', () => {
    const insights = generateLearningInsights(null, topics, '2026-12-02');
    expect(insights[0].title).toBe('Start Your Adaptive Path');
    expect(generateLearningInsights({}, []).length).toBe(1);
  });

  test('generates readiness, priority focus, due flashcard, and streak insights', () => {
    const state = {
      preferences: { dailyGoalMinutes: 45 },
      sessions: [
        { topicId: 'phy-kinematics-metro', minutes: 30, accuracy: 90, date: '2026-12-02' }
      ],
      flashcards: [
        { id: 'c1', dueDate: '2026-12-02' },
        { id: 'c2', dueDate: '2026-12-01' }
      ]
    };
    const insights = generateLearningInsights(state, topics, '2026-12-02');
    expect(insights.map((i) => i.title)).toEqual([
      'Curriculum Readiness',
      'Priority Focus Topic',
      'Spaced Repetition Due',
      'Active Study Streak'
    ]);
  });

  test('marks overall mastery success when >= 80% and singular flashcard pluralization', () => {
    const allMasteredSessions = topics.map((t) => ({
      topicId: t.id,
      minutes: 30,
      accuracy: 92,
      date: '2026-12-02'
    }));
    const insights = generateLearningInsights(
      {
        sessions: allMasteredSessions,
        flashcards: [{ id: 'c1', dueDate: '2026-12-02' }]
      },
      topics
    );
    expect(insights[0].type).toBe('success');
    expect(insights.some((i) => i.message.includes('1 bilingual flashcard due'))).toBe(true);
    expect(insights.some((i) => i.title === 'Priority Focus Topic')).toBe(false);
  });
});
