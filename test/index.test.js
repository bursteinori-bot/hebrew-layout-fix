import { test } from 'node:test';
import assert from 'node:assert/strict';
import { toHebrew, toEnglish, detect, fix } from '../src/index.js';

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

test('detect catches Hebrew words that are not in the common list', () => {
  assert.equal(detect('rumv kp,uj'), 'toHebrew');
  assert.equal(detect('please review the pull request'), null);
});
