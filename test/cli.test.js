import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const cli = fileURLToPath(new URL('../bin/cli.js', import.meta.url));
const run = (args, input) => spawnSync(process.execPath, [cli, ...args], { input, encoding: 'utf8' });

test('--check exits 1 and names the direction for mistyped text', () => {
  const he = run(['--check', ',acj gus']);
  assert.equal(he.status, 1);
  assert.equal(he.stdout.trim(), 'toHebrew');
  const en = run(['--check', 'יקךךם']);
  assert.equal(en.status, 1);
  assert.equal(en.stdout.trim(), 'toEnglish');
});

test('--check exits 0 for real English and real Hebrew', () => {
  for (const text of ['hello world', 'please call me tomorrow', 'שלום לכולם', 'רוצה לפתוח את הדלת']) {
    const result = run(['--check', text]);
    assert.equal(result.status, 0, text);
    assert.equal(result.stdout.trim(), 'null', text);
  }
});

test('--check reads from stdin', () => {
  assert.equal(run(['--check'], 'rumv kp,uj\n').status, 1);
  assert.equal(run(['--check'], 'hello world\n').status, 0);
});
