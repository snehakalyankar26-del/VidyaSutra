/**
 * VidyaSutra - Main Client Orchestrator
 * Coordinates tabs, keyboard accessibility, Web Speech audio, and state updates.
 */

import { getCurriculumTopics, getTopicById } from './modules/curriculum.js';
import {
  calculateOverallReadiness,
  calculateStudyStreak,
  getDueFlashcards,
  selectAdaptiveDifficulty
} from './modules/mastery.js';
import {
  buildSocraticTurn,
  computeVisualSimulation,
  evaluateQuizAnswer,
  getAdaptiveQuizOrder
} from './modules/tutorEngine.js';
import { generateLearningInsights } from './modules/insights.js';
import { exportLearningCsv, parseLearningCsv } from './modules/csv.js';
import { LearningStateStore, createDefaultState } from './modules/state.js';
import { buildSampleStudentData } from './modules/sample-data.js';
import {
  populateTopicSelect,
  renderInsights,
  renderCurriculumCards,
  renderSessionsTable,
  renderVisualSvg
} from './modules/ui.js';

const topics = getCurriculumTopics();
const store = new LearningStateStore(window.localStorage);
const todayIso = () => new Date().toISOString().slice(0, 10);

let activeQuizIdx = 0;
let activeQuizOrder = [];
let activeCardId = null;
let searchTimer = null;
let lastModalTrigger = null;

const el = (id) => document.getElementById(id);

function announce(msg) {
  el('live-status').textContent = msg;
}

function speakText(text) {
  if (!window.speechSynthesis || typeof window.SpeechSynthesisUtterance !== 'function') {
    announce('Audio playback is unavailable in this browser; read the transcript on screen.');
    return;
  }
  window.speechSynthesis.cancel();
  const utter = new window.SpeechSynthesisUtterance(text);
  utter.rate = 0.95;
  window.speechSynthesis.speak(utter);
}

function switchTab(targetId) {
  const tabs = Array.from(document.querySelectorAll('[role="tab"]'));
  for (const tab of tabs) {
    const isTarget = tab.id === targetId;
    tab.classList.toggle('active', isTarget);
    tab.setAttribute('aria-selected', String(isTarget));
    tab.tabIndex = isTarget ? 0 : -1;
    const panel = el(tab.getAttribute('aria-controls'));
    if (panel) panel.hidden = !isTarget;
  }
}

function bindTabsKeyboard() {
  const tabs = Array.from(document.querySelectorAll('[role="tab"]'));
  const tabIds = tabs.map((t) => t.id);

  for (const tab of tabs) {
    tab.addEventListener('click', () => switchTab(tab.id));
    tab.addEventListener('keydown', (e) => {
      const idx = tabIds.indexOf(tab.id);
      let nextIdx = -1;
      if (e.key === 'ArrowRight') nextIdx = (idx + 1) % tabIds.length;
      if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + tabIds.length) % tabIds.length;
      if (e.key === 'Home') nextIdx = 0;
      if (e.key === 'End') nextIdx = tabIds.length - 1;
      if (nextIdx >= 0) {
        e.preventDefault();
        switchTab(tabIds[nextIdx]);
        tabs[nextIdx].focus();
      }
    });
  }
}

let tutorRequestSeq = 0;

function setTutorBadge(label, variantClass) {
  const badge = el('tutor-engine-badge');
  if (!badge) return;
  badge.textContent = label;
  badge.className = `badge ${variantClass}`;
}

function applyLiveTutorResponse(data, requestSeq) {
  const tutor = data && data.tutor;
  if (!tutor || requestSeq !== tutorRequestSeq) {
    return;
  }
  if (tutor.source === 'gemini' && tutor.message) {
    el('tutor-message').textContent = tutor.message;
    setTutorBadge('Gemini Live', 'badge-success');
    return;
  }
  setTutorBadge('Offline Socratic', 'badge-info');
}

async function requestLiveGeminiTutor(payload, requestSeq) {
  if (typeof fetch !== 'function' || navigator.onLine === false) {
    setTutorBadge('Offline Socratic', 'badge-info');
    return;
  }

  try {
    const res = await fetch('/api/tutor', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!res.ok || requestSeq !== tutorRequestSeq) {
      return;
    }
    const data = await res.json();
    applyLiveTutorResponse(data, requestSeq);
  } catch {
    if (requestSeq === tutorRequestSeq) {
      setTutorBadge('Offline Socratic', 'badge-info');
    }
  }
}

function renderTutorOutput(tierOverride = null) {
  const state = store.getState();
  const topicId = el('tutor-topic').value;
  const tier = tierOverride || el('tutor-tier').value;
  el('tutor-tier').value = tier;

  const payload = {
    topicId,
    question: el('tutor-question').value,
    tier,
    difficulty: el('tutor-difficulty').value,
    locale: state.preferences.locale,
    languageAid: state.preferences.languageAid
  };

  const result = buildSocraticTurn(payload);

  if (!result.ok) {
    announce(result.error);
    return;
  }

  const r = result.response;
  el('tutor-output-title').textContent = `${r.title} (${r.tier.replace('_', ' ')})`;
  el('tutor-bilingual-chip').textContent = r.bilingualTerm;
  el('tutor-formula-box').textContent = r.formula;
  el('tutor-message').textContent = r.message;
  el('tutor-prereqs').textContent = r.prerequisites.join(', ');
  el('btn-next-tier').dataset.nextTier = r.nextTier;
  setTutorBadge('Offline Socratic', 'badge-info');

  tutorRequestSeq += 1;
  void requestLiveGeminiTutor(payload, tutorRequestSeq);
}

function renderVisualLab(resetSlider = false) {
  const topic = getTopicById(el('visual-topic-select').value) || topics[0];
  const slider = el('visual-param-slider');
  const aid = topic.visualAid;

  el('visual-param-label').textContent = aid.paramLabel;
  slider.min = String(aid.min);
  slider.max = String(aid.max);
  slider.step = String(aid.step);
  if (resetSlider) slider.value = String(aid.defaultVal);

  const val = Number(slider.value);
  el('visual-param-value').textContent = `${val} ${aid.unit}`;
  renderVisualSvg(el('visual-svg-host'), aid.type, val);

  const sim = computeVisualSimulation(aid.type, val);
  el('sim-headline').textContent = sim.headline;
  el('sim-metric').textContent = `${sim.metricLabel}: ${sim.metricValue}`;
  el('sim-summary').textContent = sim.summary;
}

function renderFlashcardDeck() {
  const state = store.getState();
  const due = getDueFlashcards(state.flashcards, todayIso());
  const deck = due.length > 0 ? due : state.flashcards;

  if (deck.length === 0) {
    activeCardId = null;
    el('flashcard-queue-info').textContent = 'No flashcards yet. Create one or load sample data.';
    el('flashcard-topic-tag').textContent = 'Empty Deck';
    el('flashcard-front').textContent = 'Add a concept card to begin spaced repetition.';
    el('flashcard-hint').textContent = '';
    el('flashcard-back').textContent = '';
    el('flashcard-back').hidden = true;
    return;
  }

  const card = deck[0];
  activeCardId = card.id;
  const topic = getTopicById(card.topicId);
  el('flashcard-queue-info').textContent =
    due.length > 0
      ? `${due.length} card(s) due today`
      : `All caught up! Previewing ${deck.length} card(s).`;
  el('flashcard-topic-tag').textContent = topic ? topic.subject : card.topicId;
  el('flashcard-front').textContent = card.front;
  el('flashcard-hint').textContent = card.bilingualHint || '';
  el('flashcard-back').textContent = card.back;
  el('flashcard-back').hidden = true;
}

function loadQuizTopic() {
  const state = store.getState();
  const topic = getTopicById(el('quiz-topic-select').value) || topics[0];
  const readiness = calculateOverallReadiness(topics, state.sessions);
  const mastery = readiness.byTopic[topic.id] || 0;
  const level = selectAdaptiveDifficulty(mastery);

  activeQuizOrder = getAdaptiveQuizOrder(topic, mastery);
  activeQuizIdx = 0;
  el('quiz-calibration-badge').textContent = `Mastery ${mastery}% -> ${level.toUpperCase()} Start`;
  renderQuizQuestion();
}

function renderQuizQuestion() {
  const q = activeQuizOrder[activeQuizIdx];
  if (!q) return;
  el('quiz-meta').textContent =
    `Question ${activeQuizIdx + 1} of ${activeQuizOrder.length} • Difficulty: ${q.difficulty}`;
  el('quiz-prompt').textContent = q.prompt;
  el('quiz-feedback').textContent = '';

  const optsHost = el('quiz-options');
  optsHost.replaceChildren();
  q.options.forEach((optText, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn btn-secondary quiz-option-btn';
    btn.textContent = `${String.fromCharCode(65 + idx)}. ${optText}`;
    btn.addEventListener('click', () => handleQuizSubmit(q, idx));
    optsHost.appendChild(btn);
  });
}

function handleQuizSubmit(question, selectedIndex) {
  const res = evaluateQuizAnswer(question, selectedIndex);
  el('quiz-feedback').textContent = res.feedback;
  const topicId = el('quiz-topic-select').value;
  store.addSession({
    topicId,
    minutes: 10,
    accuracy: res.correct ? 95 : 45,
    date: todayIso(),
    note: `Adaptive Quiz (${question.difficulty})`
  });
  announce(res.correct ? 'Quiz answer correct! Mastery updated.' : 'Feedback ready.');
}

function renderAll() {
  const state = store.getState();
  const today = todayIso();
  document.documentElement.dataset.theme = state.preferences.theme;
  el('btn-theme-toggle').textContent =
    state.preferences.theme === 'dark' ? 'Light Mode' : 'Dark Mode';
  el('btn-theme-toggle').setAttribute('aria-pressed', String(state.preferences.theme === 'dark'));

  el('locale-select').value = state.preferences.locale;
  el('language-select').value = state.preferences.languageAid;
  el('pref-name').value = state.preferences.studentName;
  el('pref-daily-goal').value = String(state.preferences.dailyGoalMinutes);
  el('learner-badge').textContent = state.preferences.studentName;

  const readiness = calculateOverallReadiness(topics, state.sessions);
  const streak = calculateStudyStreak(state.sessions, today);
  const dueCards = getDueFlashcards(state.flashcards, today);
  const weakTopic = getTopicById(readiness.weakestTopicId);

  el('kpi-readiness').textContent = `${readiness.overallPercent}%`;
  el('kpi-readiness-bar').setAttribute('aria-valuenow', String(readiness.overallPercent));
  el('kpi-readiness-fill').style.width = `${readiness.overallPercent}%`;
  el('kpi-readiness-note').textContent =
    `${readiness.masteredCount} of ${readiness.totalTopics} topics mastered`;
  el('kpi-streak').textContent = `${streak} day${streak === 1 ? '' : 's'}`;
  el('kpi-due-cards').textContent = `${dueCards.length} due`;
  el('kpi-focus-topic').textContent = weakTopic ? weakTopic.title : 'All Topics';

  renderInsights(el('insights-list'), generateLearningInsights(state, topics, today));
  renderCurriculumCards(
    el('curriculum-grid'),
    filterTopicsFromControls(),
    readiness.byTopic,
    state.preferences.locale,
    state.preferences.languageAid
  );
  renderSessionsTable(el('sessions-tbody'), state.sessions, (id) => getTopicById(id)?.title || id);
  renderFlashcardDeck();
}

function filterTopicsFromControls() {
  const subject = el('filter-subject').value;
  const board = el('filter-board').value;
  const query = el('filter-query').value.trim().toLowerCase();
  return topics.filter((t) => {
    const okSub = subject === 'all' || t.subject === subject;
    const okBoard = board === 'all' || t.board.includes(board);
    if (!okSub || !okBoard) return false;
    if (!query) return true;
    return [t.title, t.subject, t.bilingual.mr, t.bilingual.hi, t.localContext.pune]
      .join(' ')
      .toLowerCase()
      .includes(query);
  });
}

function openModal() {
  lastModalTrigger = document.activeElement;
  el('card-modal').hidden = false;
  el('card-front').focus();
}

function closeModal() {
  el('card-modal').hidden = true;
  if (lastModalTrigger && typeof lastModalTrigger.focus === 'function') {
    lastModalTrigger.focus();
  }
}

function bindEvents() {
  bindTabsKeyboard();

  el('btn-load-sample').addEventListener('click', () => {
    store.replaceAll(buildSampleStudentData(todayIso()));
    renderTutorOutput();
    renderVisualLab(true);
    loadQuizTopic();
    announce('Loaded Pune Class 10 SSC sample profile.');
  });

  el('btn-theme-toggle').addEventListener('click', () => {
    const next = store.getState().preferences.theme === 'dark' ? 'light' : 'dark';
    store.updatePreferences({ theme: next });
  });

  el('locale-select').addEventListener('change', (e) => {
    store.updatePreferences({ locale: e.target.value });
    renderTutorOutput();
  });

  el('language-select').addEventListener('change', (e) => {
    store.updatePreferences({ languageAid: e.target.value });
    renderTutorOutput();
  });

  el('tutor-form').addEventListener('submit', (e) => {
    e.preventDefault();
    renderTutorOutput();
    announce('Adaptive tutor updated.');
  });

  el('btn-next-tier').addEventListener('click', () => {
    renderTutorOutput(el('btn-next-tier').dataset.nextTier || 'analogy');
  });

  el('btn-tutor-understood').addEventListener('click', () => {
    store.addSession({
      topicId: el('tutor-topic').value,
      minutes: 15,
      accuracy: 85,
      date: todayIso(),
      note: `Socratic Tutor (${el('tutor-tier').value})`
    });
    announce('Logged 15 minutes toward topic mastery.');
  });

  el('btn-open-visual').addEventListener('click', () => {
    el('visual-topic-select').value = el('tutor-topic').value;
    renderVisualLab(true);
    switchTab('tab-multimodal');
  });

  el('btn-speak-tutor').addEventListener('click', () => speakText(el('tutor-message').textContent));
  el('btn-speak-visual').addEventListener('click', () =>
    speakText(
      `${el('sim-headline').textContent}. ${el('sim-metric').textContent}. ${el('sim-summary').textContent}`
    )
  );
  el('btn-speak-card').addEventListener('click', () =>
    speakText(`${el('flashcard-front').textContent}. ${el('flashcard-back').textContent}`)
  );

  el('visual-topic-select').addEventListener('change', () => renderVisualLab(true));
  el('visual-param-slider').addEventListener('input', () => renderVisualLab(false));

  el('btn-flip-card').addEventListener('click', () => {
    el('flashcard-back').hidden = !el('flashcard-back').hidden;
  });

  document.querySelectorAll('.sm2-rate').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!activeCardId) return;
      store.reviewFlashcard(activeCardId, Number(btn.dataset.quality), todayIso());
      announce('Flashcard scheduled with SM-2 spaced repetition.');
    });
  });

  el('filter-subject').addEventListener('change', renderAll);
  el('filter-board').addEventListener('change', renderAll);
  el('filter-query').addEventListener('input', () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(renderAll, 180);
  });

  el('curriculum-grid').addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-action]');
    if (!btn) return;
    if (btn.dataset.action === 'launch-tutor') {
      el('tutor-topic').value = btn.dataset.topicId;
      renderTutorOutput('nudge');
      switchTab('tab-tutor');
    } else if (btn.dataset.action === 'launch-visual') {
      el('visual-topic-select').value = btn.dataset.topicId;
      renderVisualLab(true);
      switchTab('tab-multimodal');
    }
  });

  el('quiz-topic-select').addEventListener('change', loadQuizTopic);
  el('btn-next-question').addEventListener('click', () => {
    if (activeQuizOrder.length === 0) return;
    activeQuizIdx = (activeQuizIdx + 1) % activeQuizOrder.length;
    renderQuizQuestion();
  });

  el('prefs-form').addEventListener('submit', (e) => {
    e.preventDefault();
    store.updatePreferences({
      studentName: el('pref-name').value,
      dailyGoalMinutes: Number(el('pref-daily-goal').value)
    });
    announce('Saved learner preferences.');
  });

  el('session-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const res = store.addSession({
      topicId: el('session-topic').value,
      minutes: Number(el('session-minutes').value),
      accuracy: Number(el('session-accuracy').value),
      date: el('session-date').value,
      note: el('session-note').value
    });
    announce(res.ok ? 'Study session recorded.' : res.errors.join(' '));
  });

  el('sessions-tbody').addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-action="delete-session"]');
    if (btn) store.deleteSession(btn.dataset.sessionId);
  });

  el('btn-export-csv').addEventListener('click', () => {
    const csv = exportLearningCsv(store.getState());
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `vidyasutra-backup-${todayIso()}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    announce('Exported DDE-safe CSV backup.');
  });

  el('input-import-csv').addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const parsed = parseLearningCsv(text);
    store.replaceAll({ ...store.getState(), ...parsed });
    announce(
      `Imported ${parsed.sessions.length} sessions and ${parsed.flashcards.length} flashcards.`
    );
  });

  el('btn-reset-data').addEventListener('click', () => {
    store.replaceAll(createDefaultState());
    announce('Reset local learner state.');
  });

  el('btn-open-card-modal').addEventListener('click', openModal);
  el('btn-close-modal').addEventListener('click', closeModal);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !el('card-modal').hidden) closeModal();
  });

  el('custom-card-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const res = store.addFlashcard({
      topicId: el('card-topic').value,
      front: el('card-front').value,
      back: el('card-back').value,
      bilingualHint: el('card-bilingual').value,
      dueDate: todayIso()
    });
    if (res.ok) {
      el('custom-card-form').reset();
      closeModal();
      announce('Added new bilingual flashcard.');
    } else {
      announce(res.errors.join(' '));
    }
  });
}

function init() {
  [
    'tutor-topic',
    'visual-topic-select',
    'quiz-topic-select',
    'session-topic',
    'card-topic'
  ].forEach((id) => populateTopicSelect(el(id), topics));
  el('session-date').value = todayIso();

  store.subscribe(renderAll);
  bindEvents();
  renderAll();
  renderTutorOutput('nudge');
  renderVisualLab(true);
  loadQuizTopic();
}

init();
