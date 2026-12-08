// Standard Israeli keyboard (SI-1452): the Hebrew character on each English key.
// Shifted keys type the same characters on both layouts, so only unshifted keys are mapped.
const EN_TO_HE = {
  q: '/', w: "'", e: 'ק', r: 'ר', t: 'א', y: 'ט', u: 'ו', i: 'ן', o: 'ם', p: 'פ',
  a: 'ש', s: 'ד', d: 'ג', f: 'כ', g: 'ע', h: 'י', j: 'ח', k: 'ל', l: 'ך', ';': 'ף', "'": ',',
  z: 'ז', x: 'ס', c: 'ב', v: 'ה', b: 'נ', n: 'מ', m: 'צ', ',': 'ת', '.': 'ץ', '/': '.',
};

const HE_TO_EN = Object.fromEntries(Object.entries(EN_TO_HE).map(([en, he]) => [he, en]));

const HEBREW_LETTER = /[א-ת]/;
const LATIN_LETTER = /[a-z]/i;

/** Text typed on the English layout while meaning Hebrew: ",acj gus" -> "תשבח עוד". */
export function toHebrew(text) {
  return [...text].map((ch) => EN_TO_HE[ch] ?? ch).join('');
}

/** Text typed on the Hebrew layout while meaning English: "ישמןמ" -> "hello". */
export function toEnglish(text) {
  return [...text].map((ch) => HE_TO_EN[ch] ?? ch).join('');
}

// Common short Hebrew words, used to tell real English from mistyped Hebrew.
const COMMON_HEBREW = new Set([
  'את', 'של', 'על', 'זה', 'לא', 'כן', 'מה', 'אני', 'אתה', 'עם', 'גם', 'יש', 'אין', 'הוא', 'היא',
  'כל', 'אם', 'רק', 'עוד', 'או', 'כי', 'לי', 'לך', 'שלי', 'אבל', 'טוב', 'תודה', 'מעולה', 'יאללה',
]);

// Signs that a Latin "word" is really Hebrew typed on the English layout.
function looksUnEnglish(word) {
  const w = word.toLowerCase();
  if (/[a-z][,;.'][a-z]/.test(w)) return true; // ת ף ץ , typed mid-word
  const letters = w.replace(/[^a-z]/g, '');
  if (letters.length >= 2 && !/[aeiouy]/.test(letters)) return true; // no vowels at all
  if (/[vj]$/.test(letters)) return true; // English words almost never end in v or j
  return false;
}

/**
 * Guess which way a piece of text needs fixing.
 * Returns "toHebrew", "toEnglish" or null when the text looks fine.
 */
export function detect(text) {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return null;
  const latin = [...text].filter((c) => LATIN_LETTER.test(c)).length;
  const hebrew = [...text].filter((c) => HEBREW_LETTER.test(c)).length;

  if (latin > 0 && hebrew === 0) {
    const asHebrew = words.map(toHebrew);
    const hits = asHebrew.filter((w) => COMMON_HEBREW.has(w.replace(/[^א-ת]/g, ''))).length;
    const odd = words.filter((w, i) => !COMMON_HEBREW.has(asHebrew[i].replace(/[^\u05D0-\u05EA]/g, '')) && looksUnEnglish(w)).length;
    return (hits + odd) / words.length >= 0.5 ? 'toHebrew' : null;
  }
  if (hebrew > 0 && latin === 0) {
    const finalsInside = words.filter((w) => /[ךםןףץ][א-ת]/.test(w)).length;
    return finalsInside / words.length >= 0.3 ? 'toEnglish' : null;
  }
  return null;
}

/** Fix the text if it looks mistyped, otherwise return it unchanged. */
export function fix(text) {
  const way = detect(text);
  if (way === 'toHebrew') return toHebrew(text);
  if (way === 'toEnglish') return toEnglish(text);
  return text;
}
