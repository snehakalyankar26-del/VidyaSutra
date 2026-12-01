# Contributing to VidyaSutra

Thank you for helping improve **VidyaSutra**!

## Development Standards (All 5 Parameters = 100/100)

1. **Code Quality & Low Complexity**: Keep functions single-purpose with cyclomatic complexity `<= 10` and max nesting depth `<= 3`. Pass `npm run lint` and `npm run format` with zero errors or warnings.
2. **Security**: Never inject user input into `innerHTML`. Preserve DDE-safe CSV escaping and strict CSP headers.
3. **Efficiency**: Maintain $O(n)$ single-pass analytics and zero heavy runtime frontend libraries.
4. **Testing**: Every PR must maintain **100% Statements, Branches, Functions, and Lines** coverage via `npm test`.
5. **Accessibility**: All UI controls must support keyboard navigation, high-contrast themes, and screen-reader semantics (`WCAG 2.1 AA`).

## Workflow

1. Fork the repository and create a feature branch.
2. Run `npm install`, `npm run lint`, `npm run format`, and `npm test`.
3. Submit a clear pull request describing your educational improvement.
