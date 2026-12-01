import { LearningStateStore, STORAGE_KEY } from '../public/js/modules/state.js';

function createMockStorage(initial = {}, throwOnSet = false) {
  const map = new Map(Object.entries(initial));
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => {
      if (throwOnSet) throw new Error('QuotaExceededError');
      map.set(k, v);
    }
  };
}

describe('Reactive Offline-First LearningStateStore', () => {
  test('works in memory without storage and falls back on corrupted JSON', () => {
    const memStore = new LearningStateStore();
    expect(memStore.getState().preferences.locale).toBe('pune');
    expect(memStore.persist()).toEqual({ saved: true });

    const validStorage = createMockStorage({
      [STORAGE_KEY]: JSON.stringify({
        preferences: { studentName: 'Meera', dailyGoalMinutes: 40, theme: 'light' },
        sessions: [{ id: 's1', topicId: 't1', minutes: 10, accuracy: 80, date: '2026-12-02' }],
        flashcards: []
      })
    });
    expect(new LearningStateStore(validStorage).getState().sessions.length).toBe(1);

    const corruptStorage = createMockStorage({ [STORAGE_KEY]: '{bad json' });
    const recovered = new LearningStateStore(corruptStorage);
    expect(recovered.getState().sessions).toEqual([]);

    const nonObjStorage = createMockStorage({ [STORAGE_KEY]: '"hello"' });
    expect(new LearningStateStore(nonObjStorage).getState().preferences.theme).toBe('light');

    const badPrefStorage = createMockStorage({
      [STORAGE_KEY]: JSON.stringify({ preferences: { dailyGoalMinutes: 1, theme: 'dark' } })
    });
    expect(new LearningStateStore(badPrefStorage).getState().preferences.dailyGoalMinutes).toBe(30);
  });

  test('supports CRUD, subscriptions, SM-2 review, and QuotaExceededError boundary', () => {
    const storage = createMockStorage();
    const store = new LearningStateStore(storage);
    let calls = 0;
    const unsub = store.subscribe(() => {
      calls += 1;
    });
    store.subscribe('not-a-fn');

    expect(store.updatePreferences({ dailyGoalMinutes: 2 }).ok).toBe(false);
    expect(store.updatePreferences({ studentName: 'Riya', theme: 'dark' }).ok).toBe(true);
    expect(store.updatePreferences({ studentName: 'Riya' }).ok).toBe(true);

    expect(store.addSession({ topicId: '' }).ok).toBe(false);
    const addedSes = store.addSession({
      id: 'ses-1',
      topicId: 'phy-kinematics-metro',
      minutes: 20,
      accuracy: 85,
      date: '2026-12-02'
    });
    expect(addedSes.ok).toBe(true);
    expect(store.getState().sessions.length).toBe(1);

    expect(store.addFlashcard({ topicId: '' }).ok).toBe(false);
    expect(
      store.addFlashcard({
        id: 'card-1',
        topicId: 'phy-kinematics-metro',
        front: 'Formula for v?',
        back: 'u + at'
      }).ok
    ).toBe(true);
    expect(
      store.addFlashcard({
        id: 'card-2',
        topicId: 'phy-kinematics-metro',
        front: 'SI unit of accel?',
        back: 'm/s^2'
      }).ok
    ).toBe(true);

    expect(store.reviewFlashcard('missing', 2, '2026-12-02').ok).toBe(false);
    const reviewed = store.reviewFlashcard('card-1', 3, '2026-12-02');
    expect(reviewed.ok).toBe(true);

    store.deleteSession('ses-1');
    expect(store.getState().sessions.length).toBe(0);
    unsub();
    store.deleteSession('nonexistent');
    expect(calls).toBe(7);

    const quotaStore = new LearningStateStore(createMockStorage({}, true));
    const quotaRes = quotaStore.replaceAll({ sessions: 'bad', flashcards: 'bad' });
    expect(quotaRes.persisted.saved).toBe(false);
    expect(quotaRes.persisted.error).toContain('QuotaExceededError');

    const nullReplace = new LearningStateStore(createMockStorage());
    nullReplace.replaceAll(null);
    expect(nullReplace.getState().sessions).toEqual([]);

    const silentQuota = new LearningStateStore({
      getItem: () => null,
      setItem: () => {
        throw {};
      }
    });
    expect(silentQuota.persist().error).toBe('Storage quota exceeded.');
  });
});
