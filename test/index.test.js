import { test } from 'node:test';
import assert from 'node:assert/strict';
import { toHebrew, toEnglish, detect, fix, getFixLabel } from '../src/index.js';

test('getFixLabel describes what was fixed', () => {
  assert.equal(getFixLabel(',acj gus', 'תשבח עוד'), 'תוקן מאנגלית לעברית');
  assert.equal(getFixLabel('יקךךם', 'hello'), 'תוקן מעברית לאנגלית');
  assert.equal(getFixLabel('ok ,acj gus', 'ok תשבח עוד'), 'תוקנו חלק מהמילים');
  assert.equal(getFixLabel('שלום עולם', 'שלום עולם'), 'לא נמצא מה לתקן');
});

test('English layout to Hebrew', () => {
  assert.equal(toHebrew(',acj gus'), 'תשבח עוד');
  assert.equal(toHebrew('rumv kp,uj'), 'רוצה לפתוח');
});

test('Hebrew layout to English', () => {
  assert.equal(toEnglish('יקךךם'), 'hello');
});

test('round trip keeps the text', () => {
  const s = 'שלום עולם';
  assert.equal(toHebrew(toEnglish(s)), s);
});

test('detect finds mistyped Hebrew', () => {
  assert.equal(detect(',acj gus'), 'toHebrew');
  assert.equal(detect('hello world'), null);
});

test('detect finds mistyped English', () => {
  assert.equal(detect('יקךךם'), 'toEnglish');
  assert.equal(detect('שלום עולם'), null);
});

test('fix leaves correct text alone', () => {
  assert.equal(fix('good morning'), 'good morning');
  assert.equal(fix('בוקר טוב'), 'בוקר טוב');
});

test('fix detects Hebrew typed with Caps Lock without changing English acronyms', () => {
  assert.equal(fix('AKUO'), 'שלום');
  assert.equal(fix('AKUO RUMV KP,UJ'), 'שלום רוצה לפתוח');
  assert.equal(fix('AKUO NASA'), 'שלום NASA');
  assert.equal(fix('AKUO HTTPS://EXAMPLE.COM'), 'שלום HTTPS://EXAMPLE.COM');
  assert.equal(fix('AKUO USER@EXAMPLE.COM'), 'שלום USER@EXAMPLE.COM');

  for (const text of ['NV', 'KT']) {
    assert.equal(fix(text), text, text);
    assert.equal(detect(text), null, text);
  }
  for (const text of ['NASA', 'OK', 'USA', 'HTML', 'API', 'GOOD MORNING', 'בוקר טוב']) {
    assert.equal(fix(text), text, text);
    assert.equal(detect(text), null, text);
  }
  for (const text of ['iPhone', 'Akuo']) {
    assert.equal(fix(text), text, text);
    assert.equal(detect(text), null, text);
  }
  assert.equal(detect('AKUO'), 'toHebrew');
});

test('fix preserves common English abbreviations', () => {
  for (const abbreviation of ['e.g.', 'i.e.', 'etc.', 'vs.']) {
    for (const variant of [abbreviation, abbreviation.toUpperCase(), abbreviation[0].toUpperCase() + abbreviation.slice(1)]) {
      for (const text of [variant, `Use ${variant} here.`]) {
        assert.equal(fix(text), text, text);
      }
    }
  }
});

test('detect catches Hebrew words that are not in the common list', () => {
  assert.equal(detect('rumv kp,uj'), 'toHebrew');
  assert.equal(detect('please review the pull request'), null);
});

test('detect ignores protected domains', () => {
  assert.equal(detect('node.js'), null);
});

test('real English words ending in v or j stay unchanged', () => {
  for (const word of ['dev', 'shiv', 'rev', 'raj']) {
    assert.equal(detect(word), null, word);
    assert.equal(fix(word), word, word);
  }
  assert.equal(fix('rumv kp,uj'), 'רוצה לפתוח');
});

test('short English words are not mistaken for mistyped Hebrew', () => {
  for (const text of ['שלום dev', 'nth term', 'gm vs']) {
    assert.equal(detect(text), null, text);
    assert.equal(fix(text), text, text);
  }
  assert.equal(detect('שלום עולם'), null);
  assert.equal(fix('שלום עולם'), 'שלום עולם');
  assert.equal(detect('good morning'), null);
  assert.equal(fix('good morning'), 'good morning');
});

test('bare domains stay unchanged inside mistyped text', () => {
  assert.equal(fix('rumv kp,uj example.com'), 'רוצה לפתוח example.com');
  assert.equal(fix('rumv kp,uj github.io'), 'רוצה לפתוח github.io');
});

test('fix recognises safe common Hebrew words typed on the English layout', () => {
  assert.equal(detect('tk'), 'toHebrew');
  assert.equal(detect('rc'), 'toHebrew');
  assert.equal(detect('vh'), 'toHebrew');
  assert.equal(detect('vhv'), 'toHebrew');
  assert.equal(detect('fnu'), 'toHebrew');
  assert.equal(detect('kpbh'), 'toHebrew');
  assert.equal(detect('tjrh'), 'toHebrew');
  assert.equal(detect('fti'), 'toHebrew');
  assert.equal(fix('tk'), 'אל');
  assert.equal(fix('rc'), 'רב');
  assert.equal(fix('vh'), 'הי');
  assert.equal(fix('vhv'), 'היה');
  assert.equal(fix('fnu'), 'כמו');
  assert.equal(fix('kpbh'), 'לפני');
  assert.equal(fix('tjrh'), 'אחרי');
  assert.equal(fix('fti'), 'כאן');
});

test('common-word detection leaves English abbreviations and correct text alone', () => {
  assert.equal(detect('the vo'), null);
  assert.equal(fix('the vo'), 'the vo');
  assert.equal(detect('The children played outside.'), null);
  assert.equal(detect('הילדים שיחקו בחוץ'), null);
  assert.equal(fix('הילדים שיחקו בחוץ'), 'הילדים שיחקו בחוץ');
});

test('mixed lines are fixed word by word', () => {
  assert.equal(fix('ok ,acj gus'), 'ok תשבח עוד');
  assert.equal(fix('תודה ,acj gus'), 'תודה תשבח עוד');
  assert.equal(fix('rumv kp,uj the PR'), 'רוצה לפתוח the PR');
});

test('mixed lines keep correct words of both languages', () => {
  assert.equal(fix('שלום hello'), 'שלום hello');
  assert.equal(fix('npm test עבר'), 'npm test עבר');
});

test('mixed lines keep English words that convert to Hebrew final letters mid-word', () => {
  assert.equal(fix('akuo hello'), 'שלום hello');
  assert.equal(fix('akuo\thello'), 'שלום\thello');
  assert.equal(detect('akuo hello'), 'toHebrew');
  assert.equal(fix('hello'), 'hello');
  assert.equal(fix('בוקר טוב'), 'בוקר טוב');
});

test('commas between Latin letters are converted as Hebrew words', () => {
  assert.equal(fix('t,v'), 'אתה');
  assert.equal(detect('t,v'), 'toHebrew');
  assert.equal(fix('t,v ctt?'), 'אתה באא?');
  assert.equal(detect('t,v ctt?'), 'toHebrew');
});

test('fix preserves URLs and email addresses', () => {
  const urls = 'http://example.com/a,b https://example.com/a,b www.example.com/a,b';
  const email = 'x@y.z';

  assert.equal(fix(`rumv kp,uj ${urls} ${email}`), `רוצה לפתוח ${urls} ${email}`);
  assert.equal(fix(`פךקשדק רקהןק' ${urls} ${email}`), `please review ${urls} ${email}`);
  assert.equal(fix(`Please visit ${urls} and email ${email}`), `Please visit ${urls} and email ${email}`);
  assert.equal(fix(`שלום: ${urls}, תודה ${email}`), `שלום: ${urls}, תודה ${email}`);
});

test('a whole mistyped line is still converted whole', () => {
  assert.equal(fix('rumv kp,uj'), 'רוצה לפתוח');
});

test('fix works line by line', () => {
  assert.equal(fix(',acj gus\nhello world'), 'תשבח עוד\nhello world');
});

test('paired delimiters are mirrored, unless turned off', () => {
  assert.equal(toHebrew('(akuo)'), ')שלום(');
  assert.equal(toEnglish(')יקךךם('), '(hello)');
  assert.equal(toHebrew('[a]', { brackets: false }), '[ש]');
  assert.equal(toEnglish(toHebrew('<{[(x)]}>')), '<{[(x)]}>');
});

test('everyday greetings are recognised', () => {
  assert.equal(fix("akuo' nv bang?"), 'שלום, מה נשמע?');
});
