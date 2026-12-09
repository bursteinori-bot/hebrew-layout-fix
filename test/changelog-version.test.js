import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const changelog = readFileSync(new URL('../CHANGELOG.md', import.meta.url), 'utf8');
const packageJson = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));

test('newest released changelog heading matches package.json', () => {
  const releasedVersions = [...changelog.matchAll(/^## (\d+\.\d+\.\d+)(?:\s+-.*)?$/gm)];
  assert.ok(releasedVersions.length > 0, 'changelog must contain a released version heading');
  assert.equal(packageJson.version, releasedVersions[0][1]);
});

test('changelog starts with an Unreleased section', () => {
  assert.match(changelog, /^# Changelog\n\n## Unreleased\n/m);
});

test('Unreleased changelog section is empty', () => {
  const unreleased = changelog.match(/^## Unreleased\s*\n([\s\S]*?)(?=^## |\s*$)/m);
  assert.ok(unreleased, 'changelog must contain an Unreleased section');
  assert.equal(unreleased[1].trim(), '');
});
