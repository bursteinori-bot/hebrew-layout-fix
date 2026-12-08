import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const tempDir = mkdtempSync(join(tmpdir(), 'hebrew-layout-fix-smoke-'));

try {
  const packOutput = execFileSync('npm', ['pack', '--pack-destination', tempDir, '--json'], {
    cwd: rootDir,
    encoding: 'utf8',
  });
  const [{ filename }] = JSON.parse(packOutput);
  const tarballPath = join(tempDir, filename);

  execFileSync('npm', ['install', '--prefix', tempDir, '--no-audit', '--no-fund', tarballPath], {
    cwd: rootDir,
    stdio: 'inherit',
  });

  const binPath = join(tempDir, 'node_modules', '.bin', 'hebrew-layout-fix');
  const conversion = spawnSync(binPath, ['rumv kp,uj'], { encoding: 'utf8' });
  assert.equal(conversion.status, 0, `CLI failed: ${conversion.error ?? conversion.stderr}`);
  assert.equal(conversion.stdout.trim(), 'רוצה לפתוח');

  const check = spawnSync(binPath, ['--check', 'rumv kp,uj'], { encoding: 'utf8' });
  assert.equal(check.status, 1, `--check should exit 1: ${check.error ?? check.stderr}`);
  console.log('CLI smoke test passed.');
} finally {
  rmSync(tempDir, { recursive: true, force: true });
}
