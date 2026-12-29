import { readFileSync, readdirSync } from 'node:fs';
import { extname, join, relative } from 'node:path';

const sourceRoot = new URL('../', import.meta.url);
const configPath = new URL('../src/content/brand.json', import.meta.url);
const config = JSON.parse(readFileSync(configPath, 'utf8'));
const values = [config.name, config.slug].filter(Boolean);
const textExtensions = new Set(['.css', '.html', '.js', '.json', '.mjs', '.ts', '.tsx']);
const files = [];

function walk(directory) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory() && !['coverage', 'dist', 'node_modules'].includes(entry.name)) walk(path);
    else if (textExtensions.has(extname(entry.name)) && path !== configPath.pathname) files.push(path);
  }
}

walk(sourceRoot.pathname);

const problems = [];
for (const path of files) {
  const text = readFileSync(path, 'utf8');
  for (const value of values) {
    if (text.includes(value)) problems.push(`${relative(sourceRoot.pathname, path)} hard-codes brand value "${value}"`);
  }
}

if (problems.length) {
  console.error(`Brand configuration problems:\n${problems.map((problem) => `  ${problem}`).join('\n')}`);
  process.exitCode = 1;
} else {
  console.log('Brand config OK');
}
