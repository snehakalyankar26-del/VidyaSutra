/**
 * VidyaSutra - Realistic Pune Student Sample Dataset
 * Enables one-click onboarding for demonstrations and offline exploration.
 */

import { addDaysIso } from './mastery.js';

export function buildSampleStudentData(todayIso = new Date().toISOString().slice(0, 10)) {
  return {
    preferences: {
      studentName: 'Aarav Kulkarni (Class 10 SSC)',
      locale: 'pune',
      languageAid: 'mr',
      dailyGoalMinutes: 45,
      theme: 'light'
    },
    sessions: [
      {
        id: 'ses-sample-1',
        topicId: 'phy-kinematics-metro',
        minutes: 30,
        accuracy: 88,
        date: todayIso,
        note: 'Pune Metro velocity-time graph practice'
      },
      {
        id: 'ses-sample-2',
        topicId: 'math-trig-sinhagad',
        minutes: 25,
        accuracy: 64,
        date: addDaysIso(todayIso, -1),
        note: 'Sinhagad Fort angle of elevation problems'
      },
      {
        id: 'ses-sample-3',
        topicId: 'phy-ohms-law-grid',
        minutes: 20,
        accuracy: 42,
        date: addDaysIso(todayIso, -2),
        note: 'Need extra practice on series vs parallel current'
      },
      {
        id: 'ses-sample-4',
        topicId: 'bio-photosynthesis-sahyadri',
        minutes: 20,
        accuracy: 91,
        date: addDaysIso(todayIso, -3),
        note: 'Vetal Tekdi carbon sink & light reaction'
      }
    ],
    flashcards: [
      {
        id: 'card-sample-1',
        topicId: 'phy-kinematics-metro',
        front: 'What does the area under a velocity-time graph represent?',
        back: 'Total displacement (in meters).',
        bilingualHint: 'विस्थापन (Visthapan) = वेग x वेळ',
        intervalDays: 1,
        easeFactor: 2.5,
        repetitions: 1,
        dueDate: todayIso
      },
      {
        id: 'card-sample-2',
        topicId: 'math-trig-sinhagad',
        front: 'State the value of tan(45 deg) and tan(60 deg).',
        back: 'tan(45 deg) = 1  |  tan(60 deg) = sqrt(3) (~1.732)',
        bilingualHint: 'उन्नत कोन (Angle of Elevation)',
        intervalDays: 1,
        easeFactor: 2.5,
        repetitions: 1,
        dueDate: todayIso
      },
      {
        id: 'card-sample-3',
        topicId: 'phy-ohms-law-grid',
        front: 'How do you calculate electric power from Voltage (V) and Resistance (R)?',
        back: 'P = V^2 / R (derived from P = V*I and I = V/R).',
        bilingualHint: 'विद्युत शक्ती (Electric Power)',
        intervalDays: 0,
        easeFactor: 2.5,
        repetitions: 0,
        dueDate: todayIso
      },
      {
        id: 'card-sample-4',
        topicId: 'evs-water-conservation-indrayani',
        front: 'How many liters does 1 mm of rain over 1 m^2 roof collect?',
        back: 'Exactly 1 liter (before runoff losses).',
        bilingualHint: 'पावसाचे पाणी साठवण (Rainwater Harvesting)',
        intervalDays: 0,
        easeFactor: 2.5,
        repetitions: 0,
        dueDate: todayIso
      }
    ]
  };
}
