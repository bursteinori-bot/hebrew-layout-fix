# hebrew-layout-fix

Fix text that was typed with the wrong keyboard layout: Hebrew typed on the English layout, or English typed on the Hebrew one.

```
,acj gus   ->  תשבח עוד
rumv kp,uj ->  רוצה לפתוח
יקךךם      ->  hello
```

## Use it

**In the browser:** open `index.html` (or the GitHub Pages site of this repo), paste, copy the result.

**From the terminal:**

```bash
npx github:bursteinori-bot/hebrew-layout-fix ",acj gus"
echo "rumv kp,uj" | npx github:bursteinori-bot/hebrew-layout-fix
npx github:bursteinori-bot/hebrew-layout-fix --he "text"   # force English layout -> Hebrew
npx github:bursteinori-bot/hebrew-layout-fix --en "text"   # force Hebrew layout -> English
```

**In code:**

```js
import { fix, toHebrew, toEnglish, detect } from './src/index.js';
fix(',acj gus'); // "תשבח עוד"
```

`detect()` returns `"toHebrew"`, `"toEnglish"` or `null`. It uses a short list of common Hebrew words and a few signs of
"impossible English" (no vowels, punctuation inside a word, words ending in v or j).

## Develop

```bash
npm test
```

No dependencies. Node 20 or later.

## License

MIT
