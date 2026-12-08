import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { COMMON_HEBREW } from '../src/index.js';

const PROMPT = 'List exactly 30 very common Hebrew words, one word per line. Use Hebrew letters only, with no numbering, bullets, punctuation, or explanation.';

/** Return unique Hebrew words from Copilot output that are not already known. */
export function parseSuggestedWords(output) {
  const words = new Set();
  for (const line of output.split(/\r?\n/)) {
    const word = line.trim()
      .replace(/^(?:[-*]\s*|\d+[.)]\s*)/, '')
      .replace(/[.,;:!?]+$/, '');
    if (/^[\u05D0-\u05EA]+$/.test(word) && !COMMON_HEBREW.has(word)) words.add(word);
  }
  return [...words];
}

/** Ask Copilot for common Hebrew words and print only additions to the known list. */
function main() {
  const output = execFileSync('copilot', ['-p', PROMPT], { encoding: 'utf8' });
  console.log(parseSuggestedWords(output).join('\n'));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
