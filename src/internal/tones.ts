import { css, unsafeCSS, type CSSResult } from 'lit';
import type { Intent } from './types.js';

/**
 * Intent palette for Tag, Badge, Progress and Running indicator.
 * Component-private `--_intent-*` properties that read the colour roles in
 * tokens (neutral, accent, info, success, warning, danger), so every intent
 * follows the active theme, light or dark.
 * test/tokens.test.mjs reads this file and checks every pair, in both
 * themes, on sRGB and Display P3: low text >= 4.5:1 on its tint and on the
 * page, high text >= 4.5:1 on its fill, fills >= 3:1 on the page and on the
 * progress track.
 *
 *   low  = tint fill with coloured text (the default weight)
 *   high = solid fill with its on-colour text
 */

type IntentVars = {
  'low-bg': string;
  'low-fg': string;
  'high-bg': string;
  'high-fg'?: string;
};

/* TONES-START */
const TONE_VARS = {
  neutral: {
    'low-bg': 'neutral-surface',
    'low-fg': 'text',
    'high-bg': 'neutral',
    'high-fg': 'on-solid',
  },
  accent: {
    'low-bg': 'accent-surface',
    'low-fg': 'accent-text',
    'high-bg': 'accent',
    'high-fg': 'on-accent',
  },
  danger: {
    'low-bg': 'danger-surface',
    'low-fg': 'danger-text',
    'high-bg': 'danger',
  },
  info: {
    'low-bg': 'info-surface',
    'low-fg': 'info-text',
    'high-bg': 'info',
  },
  success: {
    'low-bg': 'success-surface',
    'low-fg': 'success-text',
    'high-bg': 'success',
  },
  warning: {
    'low-bg': 'warning-surface',
    'low-fg': 'warning-text',
    'high-bg': 'warning',
  },
} as const satisfies Record<string, IntentVars>;
/* TONES-END */

function intentRule(selector: string, intent: keyof typeof TONE_VARS): string {
  const vars = TONE_VARS[intent];
  const lines = Object.entries(vars).map(
    ([prop, role]) => `      --_intent-${prop}: var(--prism-color-${role});`,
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
