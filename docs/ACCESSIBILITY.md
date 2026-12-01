# VidyaSutra Accessibility Compliance (WCAG 2.1 AA)

VidyaSutra is designed so learners of all abilities can study comfortably using keyboard, screen reader, high-contrast themes, and built-in audio narration.

## Accessibility Safeguards

1. **Keyboard Navigation**: Full `ArrowRight` / `ArrowLeft` / `Home` / `End` tab switching, focus-visible outlines, and `Escape` modal dismissal returning focus to the trigger control.
2. **Screen Reader Landmarks**: Semantic `<header role="banner">`, `<nav role="navigation">`, `<main role="main">`, `<section role="tabpanel">`, and `<footer role="contentinfo">`.
3. **Skip-to-Content**: First focusable element jumps straight to `#main-content`.
4. **High Contrast Light & Dark Themes**: Accessible contrast ratios across all text, badges, formula boxes, and interactive SVG diagrams.
5. **Dual Visual + Textual Status**: Mastery progress bars and badges pair icons (`✅`, `⚠️`, `🎯`) with percentages and status labels — never color alone.
6. **Live Regions & Audio Aid**: `aria-live="polite"` announces quiz feedback, tutor turns, and backup actions; `speechSynthesis` narration provides optional read-aloud support.
7. **Reduced Motion**: `@media (prefers-reduced-motion: reduce)` disables transitions automatically.
