# VidyaSutra Architecture & Code Complexity Design

VidyaSutra is engineered around **decoupled vanilla ES Modules**, **low cyclomatic complexity (`<= 10`)**, and **100% offline-first persistence** with zero runtime frontend framework dependencies.

## Architectural Layers

1. **Accessible Presentation Layer (`public/`)**:
   - `index.html`: WCAG 2.1 AA semantic landmarks (`banner`, `navigation`, `main`, `tabpanel`, `contentinfo`).
   - `css/style.css`: High-contrast light/dark theme tokens, responsive layouts (320px–4K), `prefers-reduced-motion` support.
   - `js/app.js`: Keyboard-first UI controller (`ArrowLeft`/`ArrowRight`/`Home`/`End` tabs, `Escape` modals, Web Speech read-aloud).
   - `js/modules/ui.js`: Strictly XSS-safe DOM & SVG builder (`createElement`, `createElementNS`, `textContent` — zero `innerHTML`).

2. **Core Educational Logic Modules (`public/js/modules/`)**:
   - `curriculum.js`: Localised Maharashtra SSC/HSC, CBSE/NCERT, and ICSE knowledge graph with Pune real-world analogies and Marathi/Hindi terminology.
   - `mastery.js`: Single-pass $O(n)$ mastery calculator, adaptive difficulty calibration, study streak tracker, and SM-2 spaced repetition scheduler.
   - `tutorEngine.js`: 4-tier Socratic Adaptive Tutor (`nudge` -> `analogy` -> `worked_example` -> `mastery_check`) and 6 interactive SVG simulation calculators.
   - `insights.js`: Deterministic rule-based insights engine with zero external API latency.
   - `csv.js`: RFC 4180 CSV export/import with Formula Injection (DDE) mitigation.
   - `validators.js`: Input schemas, calendar date validation, and text sanitization.
   - `state.js`: Reactive `LearningStateStore` backed by `localStorage` with `QuotaExceededError` & corruption recovery.

3. **Backend, Gemini AI & Serverless Layer (`src/server/` & `netlify/functions/`)**:
   - `services/geminiTutor.js`: Server-side Google Gemini (`gemini-2.5-flash`) Socratic enrichment via native Node 20 `fetch`, `x-goog-api-key` header, 8s `AbortController` timeout, and deterministic offline fallback.
   - Express 5 server containerized with rootless multi-stage `Dockerfile` for Google Cloud Run.
   - Netlify Functions (`/health`, `/api/health`, `/api/tutor`, `/api/insights`) sharing the exact same ESM modules and Gemini service.
   - Strict Helmet CSP headers, Gzip compression, and `express-rate-limit`.
