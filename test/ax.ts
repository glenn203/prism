/**
 * Accessibility helpers for ElementInternals.
 *
 * Chrome exposes `ElementInternals` roles, names and states in its
 * accessibility tree (CDP). Playwright's `getByRole`, `toHaveRole` and
 * `ariaSnapshot` in the version we use still look at content attributes, so
 * they miss those internals. Tests that need the real tree go through here.
 *
 * @internal
 */

import type { Locator, Page } from '@playwright/test';

export type AxNode = {
  role?: { value?: string };
  name?: { value?: string };
  ignored?: boolean;
  properties?: { name: string; value?: { type?: string; value?: unknown } }[];
};

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const escapeAttr = (s: string) => s.replace(/\\/g, '\\\\').replace(/"/g, '\\"');

/**
 * A menu item by accessible name or visible text. Move items put the full
 * name on `aria-label` and a shorter label in the text.
 */
export const menuItem = (
  page: Page,
  name: string,
  opts?: { exact?: boolean },
): Locator => {
  const exact = opts?.exact ?? false;
  const byLabel = exact
    ? page.locator(`prism-menu-item[aria-label="${escapeAttr(name)}"]`)
    : page.locator(`prism-menu-item[aria-label*="${escapeAttr(name)}"]`);
  const byText = exact
    ? page.locator('prism-menu-item').filter({
        hasText: new RegExp(`^\\s*${escapeRe(name)}\\s*$`),
      })
    : page.locator('prism-menu-item').filter({ hasText: name });
  return byLabel.or(byText);
};

async function axNode(locator: Locator): Promise<AxNode | undefined> {
  const page = locator.page();
  const token = `ax_${crypto.randomUUID().replace(/-/g, '')}`;
  await locator.evaluate((el, t) => {
    (window as unknown as Record<string, Element>)[t] = el;
  }, token);
  const session = await page.context().newCDPSession(page);
  try {
    await session.send('Accessibility.enable');
    const { result } = await session.send('Runtime.evaluate', {
      expression: `window[${JSON.stringify(token)}]`,
      returnByValue: false,
    });
    const objectId = result.objectId;
    if (!objectId) return undefined;
    const described = await session.send('DOM.describeNode', { objectId });
    const backendNodeId = described.node.backendNodeId;
    const { nodes } = await session.send('Accessibility.getPartialAXTree', {
      backendNodeId,
      fetchRelatives: false,
    });
    return nodes[0];
  } finally {
    await session.detach();
    await page.evaluate((t) => {
      delete (window as unknown as Record<string, unknown>)[t];
    }, token);
  }
}

export const axRole = async (locator: Locator): Promise<string | undefined> =>
  (await axNode(locator))?.role?.value;

export const axName = async (locator: Locator): Promise<string | undefined> =>
  (await axNode(locator))?.name?.value;

const axProp = (node: AxNode | undefined, name: string): unknown => {
  for (const prop of node?.properties ?? []) {
    if (prop.name === name) return prop.value?.value;
  }
  return undefined;
};

const axFlag = (value: unknown): boolean =>
  value === true || value === 1 || value === 'true';

export const axBusy = async (locator: Locator): Promise<boolean> =>
  axFlag(axProp(await axNode(locator), 'busy'));

export const axChecked = async (locator: Locator): Promise<boolean> =>
  axFlag(axProp(await axNode(locator), 'checked'));

export const axDisabled = async (locator: Locator): Promise<boolean> =>
  axFlag(axProp(await axNode(locator), 'disabled'));

export const axIgnored = async (locator: Locator): Promise<boolean> => {
  const node = await axNode(locator);
  return !node || !!node.ignored;
};

/** Position stored on a card's ElementInternals. CDP's AX properties never
 *  include posinset/setsize, even from content attributes, so tests read this
 *  instead. Exposure was checked in the platform accessibility tree. */
export const cardListPosition = (
  locator: Locator,
): Promise<{ pos?: number; size?: number }> =>
  locator.evaluate((el) =>
    (
      el as HTMLElement & {
        listPosition(): { pos?: number; size?: number };
      }
    ).listPosition(),
  );
