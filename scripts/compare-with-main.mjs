import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const rootDir = resolve(fileURLToPath(new URL('..', import.meta.url)));

/** Compare fix() results from main and the working tree for the regression examples. */
async function main() {
  const baselineSource = execFileSync('git', ['show', 'main:src/index.js'], {
    cwd: rootDir,
    encoding: 'utf8',
  });
  const tempDir = mkdtempSync(join(tmpdir(), 'hebrew-layout-fix-compare-'));

  try {
    const baselinePath = join(tempDir, 'index.mjs');
    writeFileSync(baselinePath, baselineSource);

    const baseline = await import(pathToFileURL(baselinePath).href);
    const working = await import(pathToFileURL(join(rootDir, 'src/index.js')).href);
    const words = JSON.parse(readFileSync(join(rootDir, 'scripts/regression-words.json'), 'utf8'));
    const readme = readFileSync(join(rootDir, 'README.md'), 'utf8');
    const firstCodeBlock = readme.match(/```[^\n]*\n([\s\S]*?)\n```/)?.[1];
    if (!firstCodeBlock) throw new Error('README must contain an examples code block');

    const inputs = new Set(words.map(({ input }) => input));
    for (const match of firstCodeBlock.matchAll(/^\s*(.*?)\s+->\s+(.*?)\s*$/gm)) {
      inputs.add(match[1].trim());
    }

    const changes = [];
    for (const input of inputs) {
      const before = baseline.fix(input);
      const after = working.fix(input);
      if (before !== after) changes.push({ input, before, after });
    }

    if (changes.length === 0) {
      console.log('no changes');
      return;
    }

    console.log('| Input | main | working tree |');
    console.log('| --- | --- | --- |');
    for (const { input, before, after } of changes) {
      console.log(`| ${input.replaceAll('|', '\\|')} | ${before.replaceAll('|', '\\|')} | ${after.replaceAll('|', '\\|')} |`);
    }
  } finally {
    rmSync(tempDir, { recursive: true, force: true });
  }
}

await main();
