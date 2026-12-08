---
applyTo: "src/**/*.js"
---
- The key map follows the standard Israeli layout. Do not change a mapping without a source.
- Prefer false negatives over false positives in `detect()`: leaving mistyped text alone is better than breaking correct text.
- Add a test case for every word or pattern a heuristic is tuned on.
