/**
 * VidyaSutra - DDE-Safe RFC 4180 CSV Serializer & Parser
 * Mitigates spreadsheet formula injection (=, +, -, @, \t, \r).
 */

const FORMULA_PREFIX_RE = /^[=+\-@\t\r]/;

/**
 * Escapes dangerous spreadsheet formula triggers and quotes RFC 4180 fields.
 * @param {*} rawValue
 * @returns {string}
 */
export function escapeCsvCell(rawValue) {
  let str = rawValue === null || rawValue === undefined ? '' : String(rawValue);
  if (FORMULA_PREFIX_RE.test(str)) {
    str = `'${str}`;
  }
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * Unescapes a parsed CSV cell, stripping a leading DDE apostrophe guard if present.
 * @param {string} cell
 * @returns {string}
 */
export function unescapeCsvCell(cell) {
  if (typeof cell !== 'string') {
    return '';
  }
  if (cell.startsWith("'") && FORMULA_PREFIX_RE.test(cell.slice(1))) {
    return cell.slice(1);
  }
  return cell;
}

/**
 * Serializes learner sessions and flashcards into one DDE-safe CSV document.
 * @param {{sessions?: Array, flashcards?: Array}} state
 * @returns {string}
 */
export function exportLearningCsv(state = {}) {
  const rows = [['recordType', 'id', 'topicId', 'colA', 'colB', 'colC', 'colD']];
  const sessions = Array.isArray(state.sessions) ? state.sessions : [];
  const flashcards = Array.isArray(state.flashcards) ? state.flashcards : [];

  for (const s of sessions) {
    rows.push(['session', s.id, s.topicId, s.minutes, s.accuracy, s.date, s.note || '']);
  }

  for (const c of flashcards) {
    rows.push([
      'flashcard',
      c.id,
      c.topicId,
      c.front,
      c.back,
      c.dueDate || '',
      c.bilingualHint || ''
    ]);
  }

  return rows.map((row) => row.map(escapeCsvCell).join(',')).join('\n');
}

/**
 * Parses a single RFC 4180 CSV line supporting quoted commas and escaped quotes.
 * @param {string} line
 * @returns {string[]}
 */
export function parseCsvLine(line) {
  const cells = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (inQuotes && ch === '"' && line[i + 1] === '"') {
      current += '"';
      i += 1;
    } else if (ch === '"') {
      inQuotes = !inQuotes;
    } else if (ch === ',' && !inQuotes) {
      cells.push(unescapeCsvCell(current));
      current = '';
    } else {
      current += ch;
    }
  }
  cells.push(unescapeCsvCell(current));
  return cells;
}

function rowToSession([, id, topicId, minutes, accuracy, date, note]) {
  return {
    id,
    topicId,
    minutes: Number(minutes) || 15,
    accuracy: Number(accuracy) || 0,
    date: date || '2026-12-02',
    note: note || ''
  };
}

function rowToFlashcard([, id, topicId, front, back, dueDate, bilingualHint]) {
  return {
    id,
    topicId,
    front: front || '',
    back: back || '',
    dueDate: dueDate || '2026-12-02',
    bilingualHint: bilingualHint || '',
    intervalDays: 0,
    easeFactor: 2.5,
    repetitions: 0
  };
}

/**
 * Parses exported VidyaSutra CSV back into sessions and flashcards arrays.
 * @param {string} csvText
 * @returns {{sessions: Array, flashcards: Array}}
 */
export function parseLearningCsv(csvText) {
  if (typeof csvText !== 'string' || !csvText.trim()) {
    return { sessions: [], flashcards: [] };
  }

  const lines = csvText
    .replace(/\r\n/g, '\n')
    .split('\n')
    .filter((l) => l.trim().length > 0);
  const sessions = [];
  const flashcards = [];

  for (const line of lines) {
    const row = parseCsvLine(line);
    if (row[0] === 'session') {
      sessions.push(rowToSession(row));
    } else if (row[0] === 'flashcard') {
      flashcards.push(rowToFlashcard(row));
    }
  }

  return { sessions, flashcards };
}
