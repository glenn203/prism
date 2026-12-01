/**
 * Fail if a component uses a non-global --prism-* custom property
 * (or reads that property) without a matching @cssprop in its folder.
 * Also checks src/internal and src/theme (except the assembled theme.css).
 * Global tokens (--prism-color-*, --prism-space-*, and so on) are not
 * checked here; they are documented under Foundations.
 *
 * Shared properties such as --prism-button-cursor must be documented in
 * every folder that reads them, not only on the component that owns the
 * name.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'src');

const SKIP = new Set(['docs', 'tokens', 'test']);
const SKIP_FILE = /\.(test|stories|recipe)\.ts$/;
const SKIP_ASSEMBLED = new Set(['theme.css']);

// Foundations tokens: documented on the Foundations pages, not per component.
const GLOBAL = [
  'color-',
  'space-',
  'font-',
  'text-',
  'radius-',
  'duration-',
  'ease-',
  'border-',
  'elevation-',
  'focus-',
  'unit',
  'density-',
  'control-height',
  'control-padding',
  'state-',
  'motion-',
  'opacity-',
];

const usedRe =
  /var\(\s*(--prism-[a-z0-9-]+)|(?:getPropertyValue|setProperty)\(\s*['"](--prism-[a-z0-9-]+)/g;
const docRe = /@cssprop\s+\[?(--prism-[a-z0-9-]+)/g;

const isGlobal = (raw) => {
  const rest = raw.slice('--prism-'.length);
  return GLOBAL.some((prefix) => {
    if (prefix.endsWith('-')) return rest.startsWith(prefix);
    return rest === prefix || rest.startsWith(`${prefix}-`);
  });
};

const dirs = readdirSync(root, { withFileTypes: true })
  .filter((d) => d.isDirectory() && !SKIP.has(d.name))
  .map((d) => d.name)
  .sort();

const missing = [];

for (const dir of dirs) {
  const folder = join(root, dir);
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
      if (SKIP_ASSEMBLED.has(ent.name)) continue;
      const text = readFileSync(path, 'utf8');
      for (const m of text.matchAll(docRe)) documented.add(m[1]);
      for (const m of text.matchAll(usedRe)) {
        const raw = m[1] || m[2];
        if (!raw) continue;
        if (raw.endsWith('-')) continue;
        if (isGlobal(raw)) continue;
        used.add(raw);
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
