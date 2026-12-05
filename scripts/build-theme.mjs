/**
 * Assemble src/theme/theme.css from per-component *.theme.css files
 * and a few shared field/motion parts.
 *
 * Playwright inlines theme.css with addStyleTag({ path }), so @import in
 * that file would not load. The public export is also a single stylesheet.
 * This script concatenates marked sections in the historical cascade order
 * (button, field chrome, reduced-motion, remaining components, forced colours).
 *
 * Usage:
 *   node scripts/build-theme.mjs          write src/theme/theme.css
 *   node scripts/build-theme.mjs check   exit 1 if theme.css is stale
 */

import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outPath = join(root, 'src', 'theme', 'theme.css');
const shadowOutPath = join(
  root,
  'src',
  'card',
  'shadow-document-theme.generated.ts',
);

const banner = `/*
 * Default look: maps token variables onto each element's ::part() hooks.
 * This is the everyday theme, not the whole library: you can skip it and
 * bring your own look, or swap it for a different one. Load this after
 * tokens.css (already included if you imported from 'prism/theme.css').
 * Complement with polish.css if you want the occasional flourish
 * (progress comet and the like).
 *
 * Assembled from src/<component>/<component>.theme.css and a few shared
 * files in src/theme/. Run \`node scripts/build-theme.mjs\` after editing
 * a part; do not edit the assembled file by hand.
 */

/* ---------- Shared state layers (hover, press, selected) ----------
 * The mechanics live in src/internal/state-layer.ts (imported by each
 * component). Values come from --prism-state-hover / pressed / selected
 * in tokens.css. Opt out with data-prism-no-state-layer, or override
 * --_prism-state-overlay in a :host rule.
 */

`;

const SECTION_RE = /\/\* prism-theme-section: ([a-z0-9-]+) \*\//g;

function sectionsFrom(relPath) {
  const css = readFileSync(join(root, relPath), 'utf8');
  const markers = [...css.matchAll(SECTION_RE)];
  if (markers.length === 0) {
    throw new Error(`${relPath} has no prism-theme-section markers`);
  }
  const map = {};
  for (let i = 0; i < markers.length; i += 1) {
    const name = markers[i][1];
    const start = markers[i].index + markers[i][0].length;
    const end = i + 1 < markers.length ? markers[i + 1].index : css.length;
    // Drop the newline that ends the marker line; keep the rest exact so
    // adjacent parts of one historical block concatenate unchanged.
    let body = css.slice(start, end);
    if (body.startsWith('\n')) body = body.slice(1);
    map[name] = body;
  }
  return map;
}

function section(relPath, name) {
  const have = sectionsFrom(relPath);
  if (have[name] === undefined) {
    throw new Error(`${relPath} is missing section "${name}"`);
  }
  return have[name];
}

/** Adjacent parts of a historical block; joined with no extra separators. */
function block(entries) {
  return entries.map(([file, name]) => section(file, name)).join('');
}

function assemble() {
  const fields = block([
    ['src/text-input/text-input.theme.css', 'default'],
    ['src/select/select.theme.css', 'default'],
    ['src/theme/field-focus.css', 'default'],
    ['src/message-box/message-box.theme.css', 'default'],
    ['src/text-input/text-input.theme.css', 'floating'],
    ['src/password-input/password-input.theme.css', 'default'],
    ['src/search-input/search-input.theme.css', 'default'],
    ['src/text-area/text-area.theme.css', 'default'],
    ['src/otp-input/otp-input.theme.css', 'default'],
  ]);
  const otherComponents = block([
    ['src/icon-button/icon-button.theme.css', 'default'],
    ['src/menu/menu.theme.css', 'default'],
    ['src/card/card.theme.css', 'default'],
    ['src/tag/tag.theme.css', 'default'],
    ['src/tag-group/tag-group.theme.css', 'default'],
    ['src/badge/badge.theme.css', 'default'],
    ['src/avatar/avatar.theme.css', 'default'],
    ['src/progress/progress.theme.css', 'default'],
    ['src/description-list/description-list.theme.css', 'default'],
    ['src/switch/switch.theme.css', 'default'],
    ['src/checkbox/checkbox.theme.css', 'default'],
    ['src/segmented-control/segmented-control.theme.css', 'default'],
    ['src/divider/divider.theme.css', 'default'],
    ['src/spinner/spinner.theme.css', 'default'],
    ['src/skeleton/skeleton.theme.css', 'default'],
  ]);

  // Historical order, so selector overlap does not change.
  const parts = [
    banner.trimEnd(),
    section('src/theme/visually-hidden.css', 'default').trim(),
    section('src/button/button.theme.css', 'default').trim(),
    fields.trim(),
    section('src/theme/motion-reduce.css', 'default').trim(),
    section('src/button/button.theme.css', 'reduce').trim(),
    otherComponents.trim(),
    section('src/theme/fields-forced.css', 'default').trim(),
    section('src/theme/components-forced.css', 'default').trim(),
  ];
  return `${parts.join('\n\n')}\n`;
}

/** Button and Icon button default theme, for card/list shadow roots.
 *  Document selectors cannot reach default controls rendered there. */
function assembleShadowDocumentTheme() {
  const cssText = [
    section('src/button/button.theme.css', 'default').trim(),
    section('src/button/button.theme.css', 'reduce').trim(),
    section('src/icon-button/icon-button.theme.css', 'default').trim(),
  ].join('\n\n');
  return `/* Generated by scripts/build-theme.mjs. Do not edit. */
import { unsafeCSS } from 'lit';

export const shadowDocumentTheme = unsafeCSS(
  ${JSON.stringify(cssText)},
);
`;
}

const assembled = assemble();
const assembledShadow = assembleShadowDocumentTheme();
const check = process.argv.includes('check');

if (check) {
  const current = readFileSync(outPath, 'utf8');
  const currentShadow = readFileSync(shadowOutPath, 'utf8');
  let stale = false;
  if (current !== assembled) {
    console.error(
      'src/theme/theme.css is out of date. Run `node scripts/build-theme.mjs` and commit the result.',
    );
    stale = true;
  }
  if (currentShadow !== assembledShadow) {
    console.error(
      'src/card/shadow-document-theme.generated.ts is out of date. Run `node scripts/build-theme.mjs` and commit the result.',
    );
    stale = true;
  }
  process.exit(stale ? 1 : 0);
}

writeFileSync(outPath, assembled);
writeFileSync(shadowOutPath, assembledShadow);
console.log('wrote src/theme/theme.css');
console.log('wrote src/card/shadow-document-theme.generated.ts');
