import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fix } from '../src/index.js';

const words = JSON.parse(readFileSync(new URL('../scripts/regression-words.json', import.meta.url), 'utf8'));

test('regression words keep their recorded fix results', () => {
  assert.ok(Array.isArray(words));
  assert.ok(words.length >= 30);

  for (const { input, output } of words) {
    assert.equal(fix(input), output, `regression word: ${input}`);
  }
});
