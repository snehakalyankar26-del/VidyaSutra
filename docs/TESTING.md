# VidyaSutra Testing & Complexity Verification

VidyaSutra enforces **100% automated test coverage** across all four Jest dimensions and strict cyclomatic complexity limits via ESLint.

## Enforced Quality Gates

- **Statements**: 100%
- **Branches**: 100%
- **Functions**: 100%
- **Lines**: 100%
- **ESLint Complexity**: `<= 10` per function, max nesting depth `<= 3`

## Running Verification Locally

```bash
npm run format   # Verify Prettier formatting
npm run lint     # Verify ESLint rules & complexity <= 10
npm test         # Run 9 Jest + Supertest suites with 100% coverage threshold
```

## Test Suites

1. `tests/curriculum.test.js`: Localised curriculum filtering, bilingual Marathi/Hindi lookups, and topic indexing.
2. `tests/mastery.test.js`: Weighted $O(n)$ mastery, leap-year UTC date arithmetic, SM-2 intervals, and study streaks.
3. `tests/tutorEngine.test.js`: All 4 Socratic scaffolding tiers, adaptive quiz ordering, diagnostic feedback, and 6 multimodal simulations.
4. `tests/insights.test.js`: Rule-based onboarding, readiness estimation, priority focus, due flashcards, and streaks.
5. `tests/validators.test.js`: Boundary checks, invalid calendar dates (`Feb 30`), control-character sanitization, and enum defaults.
6. `tests/csv.test.js`: RFC 4180 round-trip integrity and DDE formula injection neutralization (`=`, `+`, `-`, `@`, `\t`, `\r`).
7. `tests/state.test.js`: `localStorage` persistence, corrupted JSON fallback, subscriber notifications, and `QuotaExceededError` handling.
8. `tests/api.test.js`: Supertest integration tests for Helmet CSP headers, `/health`, `/api/insights`, `/api/tutor`, SPA routing, 404, and 500 masking.
9. `tests/geminiTutor.test.js`: Unit tests for Gemini config parsing, Socratic prompt generation, candidate extraction, live `fetch` mocking, timeout/abort handling, and offline fallback.
