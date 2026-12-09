import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fix } from '../src/index.js';

const readme = readFileSync(new URL('../README.md', import.meta.url), 'utf8');

test('README examples in the first code block stay correct', () => {
  const firstCodeBlock = readme.match(/```[^\n]*\n([\s\S]*?)\n```/)?.[1];
  assert.ok(firstCodeBlock, 'README must contain a code block');

  const examples = [...firstCodeBlock.matchAll(/^\s*(.*?)\s+->\s+(.*?)\s*$/gm)];
  assert.ok(examples.length > 0, 'first README code block must contain examples');

  for (const [, input, output] of examples) {
    assert.equal(fix(input.trim()), output.trim(), `README example: ${input.trim()}`);
  }
});

test('README documents sharing text into the installed app', () => {
  assert.match(readme, /share text into the app/i);
});
