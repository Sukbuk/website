import { readdir, readFile } from 'node:fs/promises';
import { extname, resolve } from 'node:path';

const dist = resolve(import.meta.dirname, '..', 'dist');
const blocked = [
  ['currency amount', /(?<![A-Za-z0-9_/?])(?:[$€£]\s?\d[\d,]*(?:\.\d{2})?|\b(?:USD|EUR|GBP|CAD|AUD)\s?\d[\d,]*(?:\.\d{2})?)\b/i],
  ['commercial term', /\b(?:price|pricing|costs?|fees?|budget|rate card|retainer)\b/i],
  ['monthly charge', /\bper\s+month\b/i],
];
const publicExtensions = new Set(['.html', '.js', '.css', '.json', '.txt', '.xml', '.webmanifest', '.svg']);

async function listFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const nested = await Promise.all(entries.map(async (entry) => {
    const path = resolve(directory, entry.name);
    if (entry.isDirectory()) return listFiles(path);
    return publicExtensions.has(extname(entry.name)) ? [path] : [];
  }));
  return nested.flat();
}

const files = await listFiles(dist);
if (files.length === 0) throw new Error('No public build files found. Run `npm run build` first.');

const findings = [];
for (const file of files) {
  const text = await readFile(file, 'utf8');
  for (const [label, pattern] of blocked) {
    if (pattern.test(text)) findings.push(`${file.slice(dist.length + 1)}: contains a ${label}`);
  }
}

if (findings.length > 0) {
  console.error(`Public output check failed:\n${findings.map((finding) => `  ${finding}`).join('\n')}`);
  process.exitCode = 1;
} else {
  console.log(`Public output OK: ${files.length} files scanned; no commercial terms or monetary amounts found.`);
}
