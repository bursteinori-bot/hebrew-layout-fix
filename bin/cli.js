#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import { realpathSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { fix, toHebrew, toEnglish, detect } from '../src/index.js';

/** Read text from the macOS clipboard. */
function readClipboard() {
  return execFileSync('pbpaste', [], { encoding: 'utf8' });
}

/** Write text to the macOS clipboard. */
function writeClipboard(text) {
  execFileSync('pbcopy', [], { input: text });
}

/** Print detect() for text and return 1 when it looks mistyped. */
function runCheck(text, stdout) {
  const direction = detect(text);
  stdout.write(`${String(direction)}\n`);
  return direction ? 1 : 0;
}

/** Run the CLI with injectable clipboard functions and output streams. */
export function runCli(args, {
  readClipboard: read = readClipboard,
  writeClipboard: write = writeClipboard,
  stdout = process.stdout,
  stderr = process.stderr,
} = {}) {
  const check = args[0] === '--check';
  const clip = args[0] === '--clip';
  const mode = args[0] === '--he' ? toHebrew : args[0] === '--en' ? toEnglish : fix;
  const rest = args[0]?.startsWith('--') ? args.slice(1) : args;

  if (args.includes('--help')) {
    stdout.write('Usage: hebrew-layout-fix [--he | --en | --check | --clip] [text]\n  With no text, reads from stdin.\n  --he     force English layout -> Hebrew\n  --en     force Hebrew layout -> English\n  --check  print what detect() finds, exit 1 if the text looks mistyped\n  --clip   fix the macOS clipboard in place and print the result\n');
    return 0;
  }

  if (clip) {
    let input;
    try {
      input = read();
    } catch (error) {
      if (error?.code !== 'ENOENT') throw error;
      stderr.write('שגיאה: הפקודה pbpaste לא זמינה במערכת.\n');
      return 2;
    }
    const output = fix(input);
    write(output);
    stdout.write(`${output}\n`);
    return 0;
  }

  if (rest.length) {
    const text = rest.join(' ');
    if (check) return runCheck(text, stdout);
    stdout.write(`${mode(text)}\n`);
    return 0;
  }

  let input = '';
  process.stdin.setEncoding('utf8');
  process.stdin.on('data', (chunk) => (input += chunk));
  process.stdin.on('end', () => {
    if (check) {
      process.exitCode = runCheck(input, stdout);
      return;
    }
    stdout.write(input.split('\n').map(mode).join('\n'));
  });
  return 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(realpathSync(resolve(process.argv[1]))).href) {
  process.exitCode = runCli(process.argv.slice(2));
}
