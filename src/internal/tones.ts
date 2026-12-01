import { css, unsafeCSS, type CSSResult } from 'lit';
import type { Intent } from './types.js';

/**
 * Intent palette for Tag, Badge, Progress and Running indicator.
 * Component-private `--_intent-*` properties that read the colour roles in
 * tokens (neutral, accent, info, success, warning, danger), so every intent
 * follows the active theme, light or dark. The hex after each role is its
 * light sRGB value, used when the token stylesheet is not loaded.
 * test/tokens.test.mjs reads this file and checks the fallbacks and every
 * pair, in both themes, on sRGB and Display P3: low text >= 4.5:1 on its tint
 * and on the page, high text >= 4.5:1 on its fill, fills >= 3:1 on the page
 * and on the progress track.
 *
 *   low  = tint fill with coloured text (the default weight)
 *   high = solid fill with its on-colour text
 */

type IntentVar = readonly [role: string, hex: string];
type IntentVars = {
  'low-bg': IntentVar;
  'low-fg': IntentVar;
  'high-bg': IntentVar;
  'high-fg'?: IntentVar;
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
} as const satisfies Record<string, IntentVars>;
/* TONES-END */

function intentRule(selector: string, intent: keyof typeof TONE_VARS): string {
  const vars = TONE_VARS[intent];
  const lines = Object.entries(vars).map(
    ([prop, [role, hex]]) =>
      `      --_intent-${prop}: var(--prism-color-${role}, ${hex});`,
  );
  return `    ${selector} {\n${lines.join('\n')}\n    }`;
}

export const INTENT_VALUES = [
  'neutral',
  'accent',
  'danger',
  'info',
  'success',
  'warning',
] as const satisfies readonly Intent[];

function intentSheet(select: (intent: string) => string): CSSResult {
  const chunks: string[] = [];
  for (const intent of INTENT_VALUES) {
    chunks.push(intentRule(select(intent), intent));
  }
  return css`
    ${unsafeCSS(chunks.join('\n'))}
  `;
}

/** `attr` is the host attribute that carries the intent. The theme reads the
 * four properties (`--_intent-low-bg`, `--_intent-low-fg`, `--_intent-high-bg`,
 * `--_intent-high-fg`) from the host. `fallback` is the look when the
 * attribute is omitted. */
export function intentPalette(
  attr: string,
  fallback: Intent = 'neutral',
): CSSResult {
  return intentSheet((intent) =>
    intent === fallback
      ? `:host, :host([${attr}='${intent}'])`
      : `:host([${attr}='${intent}'])`,
  );
}
