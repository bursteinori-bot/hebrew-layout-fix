#!/usr/bin/env node
import { fix, toHebrew, toEnglish, detect } from '../src/index.js';

const args = process.argv.slice(2);
const check = args[0] === '--check';
const mode = args[0] === '--he' ? toHebrew : args[0] === '--en' ? toEnglish : fix;
const rest = args[0]?.startsWith('--') ? args.slice(1) : args;

if (args.includes('--help')) {
  console.log('Usage: hebrew-layout-fix [--he | --en | --check] [text]\n  With no text, reads from stdin.\n  --he     force English layout -> Hebrew\n  --en     force Hebrew layout -> English\n  --check  print what detect() finds, exit 1 if the text looks mistyped');
  process.exit(0);
}

/** Print detect() for the text and exit 1 when it looks mistyped. */
function runCheck(text) {
  const direction = detect(text);
  console.log(String(direction));
  process.exit(direction ? 1 : 0);
}

if (rest.length) {
  if (check) runCheck(rest.join(' '));
  console.log(mode(rest.join(' ')));
} else {
  let input = '';
  process.stdin.setEncoding('utf8');
  process.stdin.on('data', (chunk) => (input += chunk));
  process.stdin.on('end', () => {
    if (check) runCheck(input);
    process.stdout.write(input.split('\n').map(mode).join('\n'));
  });
}
