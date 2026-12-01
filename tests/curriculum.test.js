import {
  getCurriculumTopics,
  getTopicById,
  filterCurriculum,
  getLocalisedTerm
} from '../public/js/modules/curriculum.js';

describe('Curriculum Knowledge Graph', () => {
  test('returns frozen array of 6 localised topics', () => {
    const topics = getCurriculumTopics();
    expect(topics.length).toBe(6);
    expect(Object.isFrozen(topics)).toBe(true);
  });

  test('getTopicById handles valid, missing, and invalid inputs', () => {
    expect(getTopicById('phy-kinematics-metro')?.subject).toBe('Physics');
    expect(getTopicById('unknown-id')).toBeNull();
    expect(getTopicById('')).toBeNull();
    expect(getTopicById(null)).toBeNull();
  });

  test('filterCurriculum filters by subject, board, and bilingual keyword', () => {
    expect(filterCurriculum().length).toBe(6);
    expect(filterCurriculum({ subject: 'all', board: 'all', query: ' ' }).length).toBe(6);
    expect(filterCurriculum({ subject: 'Physics' }).length).toBe(2);
    expect(filterCurriculum({ board: 'Maharashtra' }).length).toBe(4);
    expect(
      filterCurriculum({ subject: 'Physics', board: 'Maharashtra', query: 'Metro' }).length
    ).toBe(1);
    expect(filterCurriculum({ query: 'Sinhagad' }).length).toBe(1);
    expect(filterCurriculum({ query: 'त्रिकोणमिती' }).length).toBe(1);
    expect(filterCurriculum({ subject: 'Physics', board: 'ICSE' }).length).toBe(0);
  });

  test('getLocalisedTerm returns Marathi, Hindi, English, or empty fallback', () => {
    const topic = getTopicById('math-trig-sinhagad');
    expect(getLocalisedTerm(topic, 'mr')).toContain('त्रिकोणमिती');
    expect(getLocalisedTerm(topic, 'hi')).toContain('त्रिकोणमिति');
    expect(getLocalisedTerm(topic, 'en')).toBe(topic.title);
    expect(getLocalisedTerm(topic)).toContain('त्रिकोणमिती');
    expect(getLocalisedTerm(null)).toBe('');
  });
});
