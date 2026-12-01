import { css, unsafeCSS, type CSSResult } from 'lit';

/**
 * Tone palette for Tag, Badge and Progress. Component-private `--_tone-*`
 * properties that read the colour roles in tokens (neutral, accent, info,
 * success, warning, danger), so every tone follows the active theme, light or
 * dark. The hex after each role is its light sRGB value, used when the token
 * stylesheet is not loaded. test/tokens.test.mjs reads this file and checks
 * the fallbacks and every pair, in both themes, on sRGB and Display P3:
 * low text >= 4.5:1 on its tint and on the page, high text >= 4.5:1 on its
 * fill, fills >= 3:1 on the page and on the progress track.
 *
 *   low  = tint fill with coloured text (the default emphasis)
 *   high = solid fill with its on-colour text
 *
 * The same table feeds `tonePalette` (attribute selectors) and
 * `toneStatePalette` (`:state(tone-*)`), so the two cannot drift.
 */

type ToneVar = readonly [role: string, hex: string];
type ToneVars = {
  'low-bg': ToneVar;
  'low-fg': ToneVar;
  'high-bg': ToneVar;
  'high-fg'?: ToneVar;
};

/* TONES-START */
const TONE_VARS = {
  neutral: {
    'low-bg': ['neutral-surface', '#f2f5f9'],
    'low-fg': ['text', '#13161b'],
    'high-bg': ['neutral', '#373c43'],
    'high-fg': ['on-solid', '#fcfdff'],
  },
  accent: {
    'low-bg': ['accent-surface', '#f2f5f9'],
    'low-fg': ['accent-text', '#20242a'],
    'high-bg': ['accent', '#13161b'],
    'high-fg': ['on-accent', '#fcfdff'],
  },
  danger: {
    'low-bg': ['danger-surface', '#ffd8db'],
    'low-fg': ['danger-text', '#920034'],
    'high-bg': ['danger', '#b80044'],
  },
  info: {
    'low-bg': ['info-surface', '#c8e8fc'],
    'low-fg': ['info-text', '#005476'],
    'high-bg': ['info', '#006c97'],
  },
  success: {
    'low-bg': ['success-surface', '#bbf2d3'],
    'low-fg': ['success-text', '#005c3b'],
    'high-bg': ['success', '#00764c'],
  },
  warning: {
    'low-bg': ['warning-surface', '#fddeaf'],
    'low-fg': ['warning-text', '#733e00'],
    'high-bg': ['warning', '#8d5400'],
  },
} as const satisfies Record<string, ToneVars>;
/* TONES-END */

function toneRule(selector: string, tone: keyof typeof TONE_VARS): string {
  const vars = TONE_VARS[tone];
  const lines = Object.entries(vars).map(
    ([prop, [role, hex]]) =>
      `      --_tone-${prop}: var(--prism-color-${role}, ${hex});`,
  );
  return `    ${selector} {\n${lines.join('\n')}\n    }`;
}

function toneSheet(select: (tone: string) => string): CSSResult {
  const chunks = [toneRule(':host', 'neutral')];
  for (const tone of [
    'accent',
    'danger',
    'info',
    'success',
    'warning',
  ] as const) {
    chunks.push(toneRule(select(tone), tone));
  }
  return css`
    ${unsafeCSS(chunks.join('\n'))}
  `;
}

/** `attr` is the host attribute that carries the tone. The theme reads the four
 * properties (`--_tone-low-bg`, `--_tone-low-fg`, `--_tone-high-bg`,
 * `--_tone-high-fg`) from the host. */
export function tonePalette(attr: string): CSSResult {
  return toneSheet((tone) => `:host([${attr}='${tone}'])`);
}

/** Same palette, keyed by `:state(tone-*)` so a host need not write an attribute. */
export function toneStatePalette(): CSSResult {
  return toneSheet((tone) => `:host(:state(tone-${tone}))`);
}

export const TONE_VALUES = [
  'neutral',
  'accent',
  'danger',
  'info',
  'success',
  'warning',
] as const;
