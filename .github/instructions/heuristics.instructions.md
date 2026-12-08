---
applyTo: "src/**/*.js"
---
- The key map follows the standard Israeli layout. Do not change a mapping without a source.
- Prefer false negatives over false positives in `detect()`: leaving mistyped text alone is better than breaking correct text.
- Add a test case for every word or pattern a heuristic is tuned on.
- Before adding a test file, check `test/` and name the file for its feature.
- Never convert URLs or email addresses (#13); keep that regression test passing when changing heuristics.
