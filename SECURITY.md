# Security Policy

## Supported Versions

| Version | Supported          |
| ------- | ------------------ |
| 1.0.x   | :white_check_mark: |

## Security Architecture

VidyaSutra is engineered according to privacy-first, zero-trust principles:

1. **Client-Side Local Storage**: Student progress, flashcards, study sessions, and mastery metrics remain in browser `localStorage`. No third-party tracking or silent data collection.
2. **Formula Injection Guard (DDE Mitigation)**: CSV export escapes dangerous leading characters (`=`, `+`, `-`, `@`, `\t`, `\r`) with an apostrophe (`'`) and cleanly restores on import.
3. **Strict Content Security Policy**: Helmet and Netlify edge headers disallow inline scripts (`script-src 'self'`), frames (`frame-src 'none'`), and plugins (`object-src 'none'`).
4. **XSS-Safe DOM Rendering**: `public/js/modules/ui.js` creates DOM nodes exclusively via `document.createElement` and `textContent` — untrusted user strings never enter `innerHTML`.
5. **Rate Limiting & Payload Caps**: `/api` routes enforce `express-rate-limit` and `100kb` JSON body limits with sanitized error responses.

## Reporting a Vulnerability

Please report security issues confidentially via GitHub Security Advisories instead of opening a public issue.
