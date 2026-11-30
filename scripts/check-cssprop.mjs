/**
 * Fail if a component uses var(--prism-<component>-*) (or reads that
 * custom property) without a matching @cssprop in its JSDoc.
 * Global tokens (--prism-color-*, --prism-space-*, and so on) are not
 * checked here; they are documented under Foundations.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'src');

const SKIP = new Set(['docs', 'internal', 'theme', 'tokens', 'test']);
const SKIP_FILE = /\.(test|stories|recipe)\.ts$/;

const usedRe =
  /var\(\s*(--prism-[a-z0-9-]+)|(?:getPropertyValue|setProperty)\(\s*['"](--prism-[a-z0-9-]+)/g;
const docRe = /@cssprop\s+\[?(--prism-[a-z0-9-]+)/g;

const dirs = readdirSync(root, { withFileTypes: true })
  .filter((d) => d.isDirectory() && !SKIP.has(d.name))
  .map((d) => d.name)
  .sort();

const missing = [];

for (const dir of dirs) {
  const folder = join(root, dir);
  const prefix = `${dir}-`;
  const used = new Set();
  const documented = new Set();

  const walk = (dirPath) => {
    for (const ent of readdirSync(dirPath, { withFileTypes: true })) {
      const path = join(dirPath, ent.name);
      if (ent.isDirectory()) {
        walk(path);
        continue;
      }
      if (!/\.(ts|css)$/.test(ent.name)) continue;
      if (SKIP_FILE.test(ent.name)) continue;
      const text = readFileSync(path, 'utf8');
      if (ent.name.endsWith('.ts')) {
        for (const m of text.matchAll(docRe)) documented.add(m[1]);
      }
      for (const m of text.matchAll(usedRe)) {
        const raw = m[1] || m[2];
        if (!raw) continue;
        const rest = raw.slice('--prism-'.length);
        if (rest.endsWith('-')) continue;
        if (rest === dir || rest.startsWith(prefix)) used.add(raw);
      }
    }
  };
  walk(folder);

  for (const name of [...used].sort()) {
    if (!documented.has(name)) {
      missing.push(`${dir}: ${name} is used but has no @cssprop`);
    }
  }
}

if (missing.length) {
  console.error(
    'Component custom properties must be documented with @cssprop:\n' +
      missing.map((l) => `  ${l}`).join('\n'),
  );
  process.exit(1);
}
