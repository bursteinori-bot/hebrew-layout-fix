# Copilot instructions - hebrew-layout-fix

Fixes text typed with the wrong keyboard layout (Hebrew on the English layout, or the other way round).

## Layout
- `src/index.js`: the key map (Israeli SI-1452 layout) and `toHebrew`, `toEnglish`, `detect`, `fix`.
- `bin/cli.js`: the command line tool (arguments or stdin).
- `index.html`: a one-page web tool that imports `src/index.js` directly. It must keep working without a build step.
- `test/`: tests.

## Rules
- Plain JavaScript (ES modules), Node 20+, **no runtime dependencies**. Ask before adding any package.
- Tests use the built-in `node:test` and `node:assert/strict`. Every change comes with a test. Run `npm test` before committing.
- Before adding a test file, check `test/` and name the file for its feature.
- Never convert URLs or email addresses (#13); keep that regression test passing when changing heuristics.
- Work on a branch and open a pull request. Ori merges.
- Keep functions small and documented with a one-line JSDoc comment.
- Use "-" for dashes in text, never long dashes.
- Reply to Ori in Hebrew. Code, comments and the README stay in English.
- `detect()` must never "fix" correct text. Every new heuristic needs a test with real English and real Hebrew that stays unchanged.
- Compare heuristic changes against `main` on the regression list before tuning thresholds.
- Keep `detect()` and `fix()` consistent so `--check` matches whether `fix()` changes text.
- The service worker must prefer fresh network code, update its cache, and retain offline fallback.
