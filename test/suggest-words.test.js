import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseSuggestedWords } from '../scripts/suggest-words.mjs';

test('parses unique new Hebrew words from formatted Copilot output', () => {
  const output = `1. שלום
- עולם
3) חלון
עולם
The most common Hebrew words are:
hello`;

  assert.deepEqual(parseSuggestedWords(output), ['עולם', 'חלון']);
});
