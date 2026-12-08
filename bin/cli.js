#!/usr/bin/env node
import { fix, toHebrew, toEnglish } from '../src/index.js';

const args = process.argv.slice(2);
const mode = args[0] === '--he' ? toHebrew : args[0] === '--en' ? toEnglish : fix;
const rest = args[0]?.startsWith('--') ? args.slice(1) : args;

if (args.includes('--help')) {
  console.log('Usage: hebrew-layout-fix [--he | --en] [text]\n  With no text, reads from stdin.\n  --he  force English layout -> Hebrew\n  --en  force Hebrew layout -> English');
  process.exit(0);
}

if (rest.length) {
  console.log(mode(rest.join(' ')));
} else {
  let input = '';
  process.stdin.setEncoding('utf8');
  process.stdin.on('data', (chunk) => (input += chunk));
  process.stdin.on('end', () => process.stdout.write(input.split('\n').map(mode).join('\n')));
}
