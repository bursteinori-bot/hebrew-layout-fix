# hebrew-layout-fix

Fix text that was typed with the wrong keyboard layout: Hebrew typed on the English layout, or English typed on the Hebrew one.

```
,acj gus   ->  תשבח עוד
rumv kp,uj ->  רוצה לפתוח
יקךךם      ->  hello
```

## Use it

**In the browser:** open the [web page](https://bursteinori-bot.github.io/hebrew-layout-fix/), paste, and press Cmd/Ctrl+Enter to copy the result. When installed, share text into the app from another app to open and fix it here.

**From the terminal:**

```bash
npx github:bursteinori-bot/hebrew-layout-fix ",acj gus"
echo "rumv kp,uj" | npx github:bursteinori-bot/hebrew-layout-fix
npx github:bursteinori-bot/hebrew-layout-fix --he "text"   # force English layout -> Hebrew
npx github:bursteinori-bot/hebrew-layout-fix --en "text"   # force Hebrew layout -> English
npx github:bursteinori-bot/hebrew-layout-fix --check "text" # print detect(), exit 1 if mistyped
npx github:bursteinori-bot/hebrew-layout-fix --json "text" # print input, output, direction, and changed as JSON
npx github:bursteinori-bot/hebrew-layout-fix --json < input.txt # read stdin and emit one JSON object
npx github:bursteinori-bot/hebrew-layout-fix --clip         # fix and print the macOS clipboard in place
npx github:bursteinori-bot/hebrew-layout-fix --help         # show usage and options
```

`--clip` uses macOS `pbpaste` and `pbcopy`.
`--json` emits `{"input":"...","output":"...","direction":"toHebrew","changed":true}`. The direction is `null`
when no correction is detected; combine `--json` with `--he` or `--en` to force a direction.

**In code:**

```js
import { fix, toHebrew, toEnglish, detect } from './src/index.js';
fix(',acj gus'); // "תשבח עוד"
```

`fix()` works line by line. A line that is all mistyped is converted whole. A line that mixes correct and
mistyped words is fixed word by word, so `ok ,acj gus` becomes `ok תשבח עוד` and `תודה ,acj gus` becomes `תודה תשבח עוד`.

Paired delimiters `( ) [ ] { } < >` are mirrored on right-to-left layouts, so they are swapped too
([source](https://en.wikipedia.org/wiki/Hebrew_keyboard)). Pass `{ brackets: false }` to leave them alone.

`detect()` returns `"toHebrew"`, `"toEnglish"` or `null`. It uses a short list of common Hebrew words and a few signs of
"impossible English" (no vowels, punctuation inside a word, words ending in v or j).

## Develop

```bash
npm test
```

No dependencies. Node 20 or later.

## Experiments

Run `node scripts/suggest-words.mjs` to ask the Copilot CLI for common Hebrew words missing from the built-in list. Review suggestions manually before adding them. The parser is tested without invoking Copilot.

## License

MIT
