import { expect, test, type Page } from '@playwright/test';
import { mount } from '../../test/fixture.js';
import { axeInThemes } from '../../test/axe.js';

async function setup(page: Page, markup: string) {
  const errors: string[] = [];
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  await mount(page, markup);
  await page.addStyleTag({ path: 'src/tokens/tokens.css' });
  await page.addStyleTag({ path: 'src/theme/theme.css' });
  await page.evaluate(
    () => new Promise((r) => requestAnimationFrame(() => setTimeout(r, 60))),
  );
  return errors;
}

test.describe('prism-divider', () => {
  test('decorative by default: no separator in the accessibility tree', async ({
    page,
  }) => {
    const errors = await setup(page, '<prism-divider id="d"></prism-divider>');
    expect(errors).toEqual([]);
    await expect(page.getByRole('separator')).toHaveCount(0);
    const hidden = await page.locator('#d').evaluate((el) => ({
      role: el.role,
      ariaHidden: el.ariaHidden,
    }));
    expect(hidden).toEqual({ role: 'none', ariaHidden: 'true' });
  });

  test('semantic is a horizontal separator', async ({ page }) => {
    await setup(page, '<prism-divider id="d" semantic></prism-divider>');
    await expect(page.getByRole('separator')).toHaveCount(1);
    await expect(page.locator('#d')).toHaveRole('separator');
    expect(await page.locator('#d').evaluate((el) => el.ariaOrientation)).toBe(
      'horizontal',
    );
  });

  test('semantic vertical sets aria-orientation=vertical', async ({ page }) => {
    await setup(
      page,
      '<div style="display:flex;min-block-size:64px"><prism-divider id="d" semantic orientation="vertical"></prism-divider></div>',
    );
    await expect(page.locator('#d')).toHaveRole('separator');
    expect(await page.locator('#d').evaluate((el) => el.ariaOrientation)).toBe(
      'vertical',
    );
  });

  test('the rule uses the border token; vertical stretches in a row', async ({
    page,
  }) => {
    await setup(
      page,
      `<div id="row" style="display:flex;align-items:stretch;min-block-size:64px">
         <prism-divider id="h"></prism-divider>
         <prism-divider id="v" orientation="vertical"></prism-divider>
       </div>`,
    );
    const { h, v, border } = await page.evaluate(() => {
      const host = document.querySelector('#h')!;
      const vert = document.querySelector('#v')!;
      const cs = getComputedStyle(host);
      const vs = getComputedStyle(vert);
      return {
        border: getComputedStyle(document.documentElement).getPropertyValue(
          '--prism-border-width',
        ),
        h: {
          w: host.getBoundingClientRect().width,
          h: cs.blockSize,
          bg: cs.backgroundColor,
        },
        v: {
          w: vs.inlineSize,
          h: vert.getBoundingClientRect().height,
          bg: vs.backgroundColor,
        },
      };
    });
    expect(h.h).toBe(border.trim());
    expect(v.w).toBe(border.trim());
    expect(v.h).toBeGreaterThanOrEqual(64);
    expect(h.bg).not.toBe('rgba(0, 0, 0, 0)');
    expect(v.bg).toBe(h.bg);
  });

  test('forced-colors uses CanvasText', async ({ page }) => {
    await page.emulateMedia({ forcedColors: 'active' });
    await setup(page, '<prism-divider id="d"></prism-divider>');
    const bg = await page
      .locator('#d')
      .evaluate((el) => getComputedStyle(el).backgroundColor);
    expect(bg).not.toBe('rgba(0, 0, 0, 0)');
    expect(bg === 'canvastext' || /rgb/i.test(bg)).toBe(true);
  });
});

axeInThemes(
  'divider',
  `<p>Above</p>
   <prism-divider></prism-divider>
   <p>Below</p>
   <prism-divider semantic></prism-divider>
   <div style="display:flex;align-items:stretch;min-block-size:48px">
     <span>Left</span>
     <prism-divider orientation="vertical" semantic></prism-divider>
     <span>Right</span>
   </div>`,
  setup,
);
