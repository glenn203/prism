import { createRequire } from 'node:module';
import { expect, test, type Page } from '@playwright/test';

const require = createRequire(import.meta.url);
const AXE = require.resolve('axe-core/axe.min.js');

export type AxeRules = Record<string, { enabled: boolean }>;

/** Runs axe (WCAG 2.x A and AA) over `#root`; returns a line per violation. */
export async function axe(page: Page, rules: AxeRules = {}): Promise<string[]> {
  await page.addScriptTag({ path: AXE });
  return page.evaluate(async (rules) => {
    const r = await (
      window as unknown as {
        axe: {
          run(
            c: Element,
            o: object,
          ): Promise<{ violations: { id: string; nodes: unknown[] }[] }>;
        };
      }
    ).axe.run(document.querySelector('#root')!, {
      runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'],
      rules,
    });
    return r.violations.map(
      (v) =>
        `${v.id} (${v.nodes.length}) ${JSON.stringify(v.nodes).slice(0, 600)}`,
    );
  }, rules);
}

/** Wraps markup in a themed surface so contrast is against the page background. */
export function themed(theme: 'light' | 'dark', markup: string): string {
  return `<div data-prism-theme="${theme}" style="background:var(--prism-color-bg);color:var(--prism-color-text);padding:16px">${markup}</div>`;
}

/** axe (light) and axe (dark) cases for a representative fixture. */
export function axeInThemes(
  name: string,
  markup: string,
  setup: (page: Page, html: string) => Promise<unknown>,
  rules: AxeRules = {},
): void {
  for (const theme of ['light', 'dark'] as const) {
    test(`axe ${name}: no WCAG A/AA violations (${theme})`, async ({
      page,
    }) => {
      await setup(page, themed(theme, markup));
      expect(await axe(page, rules)).toEqual([]);
    });
  }
}
