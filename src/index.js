// Standard Israeli keyboard (SI-1452): the Hebrew character on each English key.
// Shifted letters type the same characters on both layouts, so only unshifted letters are mapped.
const EN_TO_HE = {
  q: '/', w: "'", e: 'ק', r: 'ר', t: 'א', y: 'ט', u: 'ו', i: 'ן', o: 'ם', p: 'פ',
  a: 'ש', s: 'ד', d: 'ג', f: 'כ', g: 'ע', h: 'י', j: 'ח', k: 'ל', l: 'ך', ';': 'ף', "'": ',',
  z: 'ז', x: 'ס', c: 'ב', v: 'ה', b: 'נ', n: 'מ', m: 'צ', ',': 'ת', '.': 'ץ', '/': '.',
};

// Paired delimiters are mirrored on right-to-left layouts: the key that types "(" on the English
// layout types ")" on the Hebrew one, and the same for [ ] { } < >.
// Sources: https://en.wikipedia.org/wiki/Hebrew_keyboard and https://bz.apache.org/ooo/show_bug.cgi?id=12768
// Pass { brackets: false } to toHebrew/toEnglish/fix to leave them alone.
const MIRRORED = { '(': ')', ')': '(', '[': ']', ']': '[', '{': '}', '}': '{', '<': '>', '>': '<' };

const HE_TO_EN = Object.fromEntries(Object.entries(EN_TO_HE).map(([en, he]) => [he, en]));

const convert = (map) => (text, { brackets = true } = {}) =>
  [...text].map((ch) => map[ch] ?? (brackets ? MIRRORED[ch] : undefined) ?? ch).join('');

const HEBREW_LETTER = /[א-ת]/;
const LATIN_LETTER = /[a-z]/i;

/** Text typed on the English layout while meaning Hebrew: ",acj gus" -> "תשבח עוד". */
export const toHebrew = convert(EN_TO_HE);

/** Text typed on the Hebrew layout while meaning English: "ישמןמ" -> "hello". */
export const toEnglish = convert(HE_TO_EN);

/** Describe what changed between the input and fixed output. */
export function getFixLabel(input, output) {
  if (input === output) return 'לא נמצא מה לתקן';

  const before = input.match(/[a-z\u05D0-\u05EA]+/gi) ?? [];
  const after = output.match(/[a-z\u05D0-\u05EA]+/gi) ?? [];
  if (before.length !== after.length) return 'תוקנו חלק מהמילים';

  const changed = before.flatMap((word, index) =>
    word === after[index] ? [] : [[word, after[index]]]);
  if (changed.length === 0) return 'לא נמצא מה לתקן';
  if (changed.length < before.length) return 'תוקנו חלק מהמילים';

  const directions = changed.map(([from, to]) => {
    if (/[a-z]/i.test(from) && /[\u05D0-\u05EA]/.test(to)) return 'toHebrew';
    if (/[\u05D0-\u05EA]/.test(from) && /[a-z]/i.test(to)) return 'toEnglish';
    return null;
  });
  if (directions.every((direction) => direction === 'toHebrew')) return 'תוקן מאנגלית לעברית';
  if (directions.every((direction) => direction === 'toEnglish')) return 'תוקן מעברית לאנגלית';
  return 'תוקנו חלק מהמילים';
}

// Common short Hebrew words, used to tell real English from mistyped Hebrew.
export const COMMON_HEBREW = new Set([
  'את', 'של', 'על', 'זה', 'לא', 'כן', 'מה', 'אני', 'אתה', 'עם', 'גם', 'יש', 'אין', 'הוא', 'היא',
  'היה', 'כמו', 'לפני', 'אחרי', 'כאן',
  'אל', 'רב', 'הי', 'כל', 'אם', 'רק', 'עוד', 'או', 'כי', 'לי', 'לך', 'שלי', 'אבל', 'טוב', 'תודה', 'מעולה', 'יאללה',
  'שלום', 'היי', 'בוקר', 'ערב', 'לילה', 'נשמע', 'היום', 'מחר', 'אתמול', 'עכשיו', 'אפשר', 'צריך',
  'רוצה', 'יודע', 'חושב', 'בסדר', 'סבבה', 'אוקיי', 'אולי', 'למה', 'איך', 'מתי', 'איפה', 'שם', 'פה',
]);

/** Whether a Latin word contains Hebrew punctuation keys typed with the English layout. */
function hasHebrewPunctuation(word) {
  const w = word.toLowerCase();
  return /[a-z][,;.'][a-z]/.test(w) || /^[,;.'][a-z]/.test(w);
}

// Signs that a Latin "word" is really Hebrew typed on the English layout.
function looksUnEnglish(word) {
  const w = word.toLowerCase();
  if (hasHebrewPunctuation(w)) return true;
  const letters = w.replace(/[^a-z]/g, '');
  if (letters.length >= 4 && !/[aeiouy]/.test(letters)) return true; // no vowels at all
  if (letters.length >= 4 && /[vj]$/.test(letters)) return true; // English words almost never end in v or j
  return false;
}

/** Guess direction without checking whether fix() changes the text. */
function detectDirection(text) {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return null;
  const latin = [...text].filter((c) => LATIN_LETTER.test(c)).length;
  const hebrew = [...text].filter((c) => HEBREW_LETTER.test(c)).length;

  if (latin > 0 && hebrew === 0) {
    const asHebrew = words.map(toHebrew);
    const hits = asHebrew.filter((w) => COMMON_HEBREW.has(w.replace(/[^א-ת]/g, ''))).length;
    const odd = words.filter((w, i) => !COMMON_HEBREW.has(asHebrew[i].replace(/[^\u05D0-\u05EA]/g, '')) &&
      looksUnEnglish(w) && (hasHebrewPunctuation(w) || words.length > 1 ||
        !/[vj]$/.test(w.replace(/[^a-z]/gi, '')))).length;
    return (hits + odd) / words.length >= 0.5 ? 'toHebrew' : null;
  }
  if (hebrew > 0 && latin === 0) {
    const finalsInside = words.filter((w) => /[ךםןףץ][א-ת]/.test(w)).length;
    return finalsInside / words.length >= 0.3 ? 'toEnglish' : null;
  }
  return null;
}

/** Find the direction of script changes between input and fixed text. */
function changedDirection(input, output) {
  const before = [...input];
  const after = [...output];
  for (let i = 0; i < Math.min(before.length, after.length); i++) {
    if (LATIN_LETTER.test(before[i]) && HEBREW_LETTER.test(after[i])) return 'toHebrew';
    if (HEBREW_LETTER.test(before[i]) && LATIN_LETTER.test(after[i])) return 'toEnglish';
  }
  return null;
}

/**
 * Guess which way a piece of text needs fixing.
 * Returns "toHebrew", "toEnglish" or null when the text looks fine.
 */
export function detect(text) {
  const output = fix(text);
  if (output === text) return null;
  return detectDirection(text) ?? changedDirection(text, output);
}

// Words that are certainly English, so they stay as they are inside a mistyped line ("ok ,acj gus").
const ENGLISH_WORDS = new Set([
  'ok', 'okay', 'hi', 'hey', 'the', 'and', 'or', 'is', 'to', 'of', 'in', 'on', 'it', 'you', 'i', 'a',
  'yes', 'no', 'lol', 'thanks', 'please', 'pr', 'api', 'url', 'app', 'bug', 'fix', 'test', 'code',
  'npm', 'css', 'html', 'http', 'https', 'pdf', 'cdn', 'ssh', 'sql', 'js', 'ts', 'gh', 'cli', 'tv', 'hmm', 'mr', 'ms', 'dr',
  'nasa', 'usa',
]);

const lettersOf = (word) => word.replace(/[^a-z\u05D0-\u05EA]/gi, '');

/** A Latin word that should stay English even when the rest of the line is mistyped Hebrew. */
function isSurelyEnglish(word) {
  return /[A-Z]/.test(word) || /\d/.test(word) ||
    /[ךםןףץ][א-ת]/.test(lettersOf(toHebrew(word))) ||
    (!hasHebrewPunctuation(word) && ENGLISH_WORDS.has(lettersOf(word).toLowerCase()));
}

/** A Latin word that is probably Hebrew typed on the English layout. */
function isMistypedHebrew(word) {
  if (!LATIN_LETTER.test(word) || HEBREW_LETTER.test(word) || isSurelyEnglish(word)) return false;
  const converted = lettersOf(toHebrew(word));
  if (lettersOf(word).length < 4) return COMMON_HEBREW.has(converted) || hasHebrewPunctuation(word);
  return COMMON_HEBREW.has(converted) || looksUnEnglish(word);
}

/** A Hebrew word that is probably English typed on the Hebrew layout (a final letter mid-word). */
function isMistypedEnglish(word) {
  return !LATIN_LETTER.test(word) && /[ךםןףץ][\u05D0-\u05EA]/.test(word);
}

const URL_EMAIL_OR_DOMAIN = /(?<![A-Z0-9])(?:e\.g\.|i\.e\.|etc\.|vs\.)(?![A-Z0-9])|(?:https?:\/\/|www\.)\S+|[A-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Z0-9-]+(?:\.[A-Z0-9-]+)+|(?<![A-Z0-9.-])(?:[A-Z0-9](?:[A-Z0-9-]*[A-Z0-9])?\.)+[A-Z]{2,}(?![A-Z0-9-])/gi;

/** Restore URL and email placeholders after fixing a line. */
function restoreProtected(text, protectedParts) {
  return text.replace(/\uE000(\d+)\uE001/g, (_, index) => protectedParts[index]);
}

/**
 * Fix the text if it looks mistyped, otherwise return it unchanged.
 * Works line by line. A line that is all mistyped is converted whole; a line that mixes
 * correct and mistyped words (or Hebrew and English) is fixed word by word.
 */
export function fix(text, options = {}) {
  return text.split('\n').map((line) => fixLine(line, options)).join('\n');
}

/** Fix one line while leaving URL and email text untouched. */
function fixLine(line, options) {
  const protectedParts = [];
  const maskedLine = line.replace(URL_EMAIL_OR_DOMAIN, (match) => {
    protectedParts.push(match);
    return `\uE000${protectedParts.length - 1}\uE001`;
  });
  const detectionLine = line.replace(URL_EMAIL_OR_DOMAIN, '');
  const words = maskedLine.split(/(\s+)/); // keep the spaces
  const real = words.filter((w) => w.trim());
  const latinLetters = line.match(/[a-z]/gi) ?? [];
  if (latinLetters.length >= 3 && latinLetters.every((letter) => letter === letter.toUpperCase()) &&
      detect(detectionLine.toLowerCase()) === 'toHebrew') {
    const fixed = words.map((word) => {
      if (!word.trim() || ENGLISH_WORDS.has(lettersOf(word).toLowerCase())) return word;
      return toHebrew(word.toLowerCase(), options);
    }).join('');
    return restoreProtected(fixed, protectedParts);
  }
  const keepSome = real.some((w) => LATIN_LETTER.test(w) && isSurelyEnglish(w));
  const way = detectDirection(detectionLine);

  if (way && !keepSome) {
    const fixed = way === 'toHebrew' ? toHebrew(maskedLine, options) : toEnglish(maskedLine, options);
    return restoreProtected(fixed, protectedParts);
  }

  const mixedScripts = LATIN_LETTER.test(maskedLine) && HEBREW_LETTER.test(maskedLine);
  if (!way && !mixedScripts) return restoreProtected(maskedLine, protectedParts);

  const fixed = words.map((w) => {
    if (!w.trim()) return w;
    if (isMistypedHebrew(w)) return toHebrew(w, options);
    if (mixedScripts && isMistypedEnglish(w)) return toEnglish(w, options);
    return w;
  }).join('');
  return restoreProtected(fixed, protectedParts);
}
