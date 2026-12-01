/**
 * VidyaSutra - Reactive Offline-First Learning State Store
 * Persists safely in localStorage with QuotaExceeded & corruption resilience.
 */

import { scheduleSm2Review } from './mastery.js';
import { validateStudySession, validateFlashcard, validatePreferences } from './validators.js';

export const STORAGE_KEY = 'vidyasutra_learning_state_v1';

export function createDefaultState() {
  return {
    preferences: {
      studentName: 'Learner',
      locale: 'pune',
      languageAid: 'mr',
      dailyGoalMinutes: 30,
      theme: 'light'
    },
    sessions: [],
    flashcards: []
  };
}

/**
 * Reactive state container backed by optional Web Storage.
 */
export class LearningStateStore {
  constructor(storage = null) {
    this.storage = storage;
    this.listeners = new Set();
    this.state = this.load();
  }

  load() {
    if (!this.storage) {
      return createDefaultState();
    }
    try {
      const raw = this.storage.getItem(STORAGE_KEY);
      if (!raw) {
        return createDefaultState();
      }
      const parsed = JSON.parse(raw);
      return this.normalizeState(parsed);
    } catch {
      return createDefaultState();
    }
  }

  normalizeState(raw) {
    const base = createDefaultState();
    if (!raw || typeof raw !== 'object') {
      return base;
    }
    const prefCheck = validatePreferences(raw.preferences || {});
    base.preferences = {
      ...(prefCheck.valid ? prefCheck.data : base.preferences),
      theme: raw.preferences?.theme === 'dark' ? 'dark' : 'light'
    };
    base.sessions = Array.isArray(raw.sessions) ? raw.sessions : [];
    base.flashcards = Array.isArray(raw.flashcards) ? raw.flashcards : [];
    return base;
  }

  persist() {
    if (!this.storage) {
      return { saved: true };
    }
    try {
      this.storage.setItem(STORAGE_KEY, JSON.stringify(this.state));
      return { saved: true };
    } catch (err) {
      return { saved: false, error: err?.message || 'Storage quota exceeded.' };
    }
  }

  subscribe(listener) {
    if (typeof listener === 'function') {
      this.listeners.add(listener);
    }
    return () => this.listeners.delete(listener);
  }

  notify() {
    for (const listener of this.listeners) {
      listener(this.state);
    }
  }

  getState() {
    return this.state;
  }

  updatePreferences(nextPrefs) {
    const res = validatePreferences({ ...this.state.preferences, ...nextPrefs });
    if (!res.valid) {
      return { ok: false, errors: res.errors };
    }
    const theme =
      nextPrefs.theme === 'dark' || nextPrefs.theme === 'light'
        ? nextPrefs.theme
        : this.state.preferences.theme;
    this.state = {
      ...this.state,
      preferences: { ...res.data, theme }
    };
    const persisted = this.persist();
    this.notify();
    return { ok: true, persisted };
  }

  addSession(input) {
    const res = validateStudySession(input);
    if (!res.valid) {
      return { ok: false, errors: res.errors };
    }
    this.state = {
      ...this.state,
      sessions: [res.data, ...this.state.sessions]
    };
    const persisted = this.persist();
    this.notify();
    return { ok: true, data: res.data, persisted };
  }

  deleteSession(sessionId) {
    this.state = {
      ...this.state,
      sessions: this.state.sessions.filter((s) => s.id !== sessionId)
    };
    const persisted = this.persist();
    this.notify();
    return { ok: true, persisted };
  }

  addFlashcard(input) {
    const res = validateFlashcard(input);
    if (!res.valid) {
      return { ok: false, errors: res.errors };
    }
    this.state = {
      ...this.state,
      flashcards: [res.data, ...this.state.flashcards]
    };
    const persisted = this.persist();
    this.notify();
    return { ok: true, data: res.data, persisted };
  }

  reviewFlashcard(cardId, quality, todayIso) {
    const found = this.state.flashcards.find((c) => c.id === cardId);
    if (!found) {
      return { ok: false, errors: ['Flashcard not found.'] };
    }
    const schedule = scheduleSm2Review(found, quality, todayIso);
    this.state = {
      ...this.state,
      flashcards: this.state.flashcards.map((c) => (c.id === cardId ? { ...c, ...schedule } : c))
    };
    const persisted = this.persist();
    this.notify();
    return { ok: true, schedule, persisted };
  }

  replaceAll(nextState) {
    this.state = this.normalizeState(nextState);
    const persisted = this.persist();
    this.notify();
    return { ok: true, persisted };
  }
}
