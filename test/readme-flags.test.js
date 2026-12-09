import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const readme = readFileSync(new URL('../README.md', import.meta.url), 'utf8');
const cli = fileURLToPath(new URL('../bin/cli.js', import.meta.url));

test('README documents every CLI flag', () => {
  const help = spawnSync(process.execPath, [cli, '--help'], { encoding: 'utf8' });
  assert.equal(help.status, 0);

  for (const flag of ['--he', '--en', '--check', '--clip', '--json', '--help']) {
    assert.ok(readme.includes(flag), `README is missing ${flag}`);
  }
  for (const flag of ['--he', '--en', '--check', '--clip', '--json']) {
    assert.ok(help.stdout.includes(flag), `CLI help is missing ${flag}`);
  }
});
