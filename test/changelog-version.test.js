import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const changelog = readFileSync(new URL('../CHANGELOG.md', import.meta.url), 'utf8');
const packageJson = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));

test('top changelog version matches package.json', () => {
  const topVersion = changelog.match(/^## (\d+\.\d+\.\d+)/m)?.[1];
  assert.equal(topVersion, packageJson.version);
});

test('changelog starts with an Unreleased section', () => {
  assert.match(changelog, /^# Changelog\n\n## Unreleased\n/m);
});
