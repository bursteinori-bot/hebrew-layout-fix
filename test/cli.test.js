import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { once } from 'node:events';
import { mkdtempSync, rmSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { PassThrough } from 'node:stream';
import { fileURLToPath } from 'node:url';
import { runCli } from '../bin/cli.js';

const cli = fileURLToPath(new URL('../bin/cli.js', import.meta.url));
const run = (args, input, options = {}) =>
  spawnSync(process.execPath, [cli, ...args], { input, encoding: 'utf8', ...options });

test('CLI runs through a symlink', () => {
  const directory = mkdtempSync(join(tmpdir(), 'hebrew-layout-fix-'));
  const link = join(directory, 'hebrew-layout-fix');
  symlinkSync(cli, link);

  try {
    const result = spawnSync(process.execPath, [link, 'rumv kp,uj'], { encoding: 'utf8' });
    assert.equal(result.status, 0);
    assert.equal(result.stdout, 'רוצה לפתוח\n');
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});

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

test('--clip fixes injected clipboard text, writes it back, and prints it', () => {
  let written;
  let output = '';
  const status = runCli(['--clip'], {
    readClipboard: () => ',acj gus',
    writeClipboard: (text) => { written = text; },
    stdout: { write: (text) => { output += text; } },
    stderr: { write() {} },
  });

  assert.equal(status, 0);
  assert.equal(written, 'תשבח עוד');
  assert.equal(output, 'תשבח עוד\n');
});

test('--clip reports a missing pbpaste in Hebrew and exits 2', () => {
  const result = run(['--clip'], undefined, { env: { ...process.env, PATH: '' } });
  assert.equal(result.status, 2);
  assert.match(result.stderr, /שגיאה/);
});

test('--json reports input, fixed output, and detected direction for arguments', () => {
  let output = '';
  const status = runCli(['--json', ',acj gus'], {
    stdout: { write: (text) => { output += text; } },
    stderr: { write() {} },
  });

  assert.equal(status, 0);
  assert.equal(output, '{"input":",acj gus","output":"תשבח עוד","direction":"toHebrew","changed":true}\n');
});

test('--json reads stdin as one string and preserves line endings', async () => {
  const stdin = new PassThrough();
  const end = once(stdin, 'end');
  let output = '';
  const status = runCli(['--json'], {
    stdin,
    stdout: { write: (text) => { output += text; } },
    stderr: { write() {} },
  });

  stdin.end(',acj gus\nhello world\n');
  await end;

  assert.equal(status, 0);
  assert.equal(output, '{"input":",acj gus\\nhello world\\n","output":"תשבח עוד\\nhello world\\n","direction":"toHebrew","changed":true}\n');
});

test('--json honors forced Hebrew mode', () => {
  let output = '';
  const status = runCli(['--he', '--json', ',acj gus'], {
    stdout: { write: (text) => { output += text; } },
    stderr: { write() {} },
  });

  assert.equal(status, 0);
  assert.equal(output, '{"input":",acj gus","output":"תשבח עוד","direction":"toHebrew","changed":true}\n');
});

test('--json honors forced English mode', () => {
  let output = '';
  const status = runCli(['--json', '--en', 'יקךךם'], {
    stdout: { write: (text) => { output += text; } },
    stderr: { write() {} },
  });

  assert.equal(status, 0);
  assert.equal(output, '{"input":"יקךךם","output":"hello","direction":"toEnglish","changed":true}\n');
});

test('--json leaves correct English unchanged with a null direction', () => {
  let output = '';
  const status = runCli(['--json', 'hello world'], {
    stdout: { write: (text) => { output += text; } },
    stderr: { write() {} },
  });

  assert.equal(status, 0);
  assert.equal(output, '{"input":"hello world","output":"hello world","direction":null,"changed":false}\n');
});
