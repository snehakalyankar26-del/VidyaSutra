import {
  escapeCsvCell,
  unescapeCsvCell,
  exportLearningCsv,
  parseCsvLine,
  parseLearningCsv
} from '../public/js/modules/csv.js';

describe('DDE-Safe RFC 4180 CSV Serializer & Parser', () => {
  test('neutralizes spreadsheet formula injection prefixes (=, +, -, @, tab, cr)', () => {
    expect(escapeCsvCell('=1+1')).toBe("'=1+1");
    expect(escapeCsvCell('+cmd|calc')).toBe("'+cmd|calc");
    expect(escapeCsvCell('-250')).toBe("'-250");
    expect(escapeCsvCell('@SUM(A1)')).toBe("'@SUM(A1)");
    expect(escapeCsvCell('\tbad')).toBe("'\tbad");
    expect(escapeCsvCell('hello, "world"')).toBe('"hello, ""world"""');
    expect(escapeCsvCell(null)).toBe('');
  });

  test('unescapeCsvCell restores DDE-guarded strings cleanly', () => {
    expect(unescapeCsvCell(123)).toBe('');
    expect(unescapeCsvCell("'=SUM(1,2)")).toBe('=SUM(1,2)');
    expect(unescapeCsvCell('normal')).toBe('normal');
  });

  test('round-trips sessions and flashcards including quoted commas and DDE payloads', () => {
    const original = {
      sessions: [
        {
          id: 'ses-1',
          topicId: 'phy-kinematics-metro',
          minutes: 25,
          accuracy: 90,
          date: '2026-12-02',
          note: '=HYPERLINK("bad"), "quoted"'
        }
      ],
      flashcards: [
        {
          id: 'card-1',
          topicId: 'math-trig-sinhagad',
          front: 'What is tan(45)?',
          back: '1, because opposite = adjacent',
          dueDate: '2026-12-03',
          bilingualHint: '+hint'
        }
      ]
    };

    const csv = exportLearningCsv(original);
    expect(csv).toContain("'=HYPERLINK");
    const parsed = parseLearningCsv(csv);
    expect(parsed.sessions[0].note).toBe('=HYPERLINK("bad"), "quoted"');
    expect(parsed.flashcards[0].back).toBe('1, because opposite = adjacent');
    expect(parsed.flashcards[0].bilingualHint).toBe('+hint');
  });

  test('handles empty inputs, malformed rows, and fallback defaults', () => {
    expect(exportLearningCsv()).toContain('recordType');
    const minimalCsv = exportLearningCsv({
      sessions: [{ id: 's', topicId: 't', minutes: 10, accuracy: 50, date: '2026-12-02' }],
      flashcards: [{ id: 'c', topicId: 't', front: 'f', back: 'b' }]
    });
    expect(minimalCsv).toContain('session,s,t,10,50,2026-12-02,');
    expect(parseLearningCsv('')).toEqual({ sessions: [], flashcards: [] });
    expect(parseCsvLine('a,"b""c",d')).toEqual(['a', 'b"c', 'd']);
    const partial = parseLearningCsv(
      'session,s1,t1,,,,\nflashcard,c1,t1,,,,\nunknown,u1,t1,1,2,3,4'
    );
    expect(partial.sessions[0].minutes).toBe(15);
    expect(partial.flashcards[0].dueDate).toBe('2026-12-02');
  });
});
