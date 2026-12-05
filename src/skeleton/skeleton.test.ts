import { expect, test, type Page } from '@playwright/test';
import { mount } from '../../test/fixture.js';
import { axeInThemes } from '../../test/axe.js';

async function setup(page: Page, markup: string) {
  await mount(page, markup);
  await page.addStyleTag({ path: 'src/tokens/tokens.css' });
  await page.addStyleTag({ path: 'src/theme/theme.css' });
}

const CARD = `<section aria-busy="true" aria-label="Lens profile">
  <prism-skeleton id="c" shape="circle"></prism-skeleton>
  <prism-skeleton id="t"></prism-skeleton>
  <prism-skeleton id="r" shape="rect"></prism-skeleton>
</section>`;

test.describe('prism-skeleton', () => {
  test('is hidden from assistive tech', async ({ page }) => {
    await setup(page, CARD);
    const hidden = await page.evaluate(() =>
      [...document.querySelectorAll('prism-skeleton')].map(
        (el) => el.ariaHidden,
      ),
    );
    expect(hidden).toEqual(['true', 'true', 'true']);
  });

  test('shape reflects and defaults to text', async ({ page }) => {
    await setup(page, CARD);
    const t = page.locator('#t');
    await expect(t).toHaveAttribute('shape', 'text');
    await t.evaluate((el) => {
      (el as HTMLElement & { shape: string }).shape = 'rect';
    });
    await expect(t).toHaveAttribute('shape', 'rect');
    const circle = await page.locator('#c').evaluate((el) => {
      const box = el.getBoundingClientRect();
      return {
        square: box.width === box.height,
        radius: getComputedStyle(el).borderRadius,
      };
    });
    expect(circle).toEqual({ square: true, radius: '50%' });
  });

  test('sweeps; reduced motion only pulses', async ({ page }) => {
    await setup(page, CARD);
    const name = () =>
      page.locator('#t').evaluate((el) => getComputedStyle(el).animationName);
    expect(await name()).toBe('prism-skeleton-sweep');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    expect(await name()).toBe('prism-skeleton-pulse');
  });
});

axeInThemes('skeleton', CARD, setup);
