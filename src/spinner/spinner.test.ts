import { expect, test, type Page } from '@playwright/test';
import { mount } from '../../test/fixture.js';
import { axeInThemes } from '../../test/axe.js';

async function setup(page: Page, markup: string) {
  await mount(page, markup);
  await page.addStyleTag({ path: 'src/tokens/tokens.css' });
  await page.addStyleTag({ path: 'src/theme/theme.css' });
}

const animations = (page: Page) =>
  page
    .locator('prism-spinner')
    .first()
    .evaluate((el) => {
      const svg = el.shadowRoot!.querySelector('svg')!;
      const arc = el.shadowRoot!.querySelector('[part="arc"]')!;
      return {
        host: getComputedStyle(el).animationName,
        svg: getComputedStyle(svg).animationName,
        arc: getComputedStyle(arc).animationName,
      };
    });

test.describe('prism-spinner', () => {
  test('is a status named "Loading…" by default and not focusable', async ({
    page,
  }) => {
    await setup(
      page,
      '<button id="before">Before</button><prism-spinner></prism-spinner>',
    );
    await expect(page.getByRole('status', { name: 'Loading…' })).toHaveCount(1);
    expect(
      await page.locator('prism-spinner').evaluate((el) => ({
        svgHidden: el
          .shadowRoot!.querySelector('svg')!
          .getAttribute('aria-hidden'),
        tabIndex: el.tabIndex,
      })),
    ).toEqual({ svgHidden: 'true', tabIndex: -1 });
    await page.locator('#before').focus();
    await page.keyboard.press('Tab');
    await expect(page.locator('prism-spinner')).not.toBeFocused();
  });

  test('label overrides the name', async ({ page }) => {
    await setup(
      page,
      '<prism-spinner label="Loading the spectrum"></prism-spinner>',
    );
    await expect(
      page.getByRole('status', { name: 'Loading the spectrum' }),
    ).toHaveCount(1);
  });

  test('size follows --prism-spinner-size', async ({ page }) => {
    await setup(
      page,
      '<prism-spinner style="font-size:20px"></prism-spinner><prism-spinner id="o" style="--prism-spinner-size:40px"></prism-spinner>',
    );
    const sizes = await page.evaluate(() =>
      [...document.querySelectorAll('prism-spinner')].map(
        (el) => el.getBoundingClientRect().width,
      ),
    );
    expect(sizes).toEqual([20, 40]);
  });

  test('turns and draws the arc; reduced motion only pulses', async ({
    page,
  }) => {
    await setup(page, '<prism-spinner></prism-spinner>');
    expect(await animations(page)).toEqual({
      host: 'none',
      svg: 'prism-spinner-turn',
      arc: 'prism-spinner-dash',
    });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    expect(await animations(page)).toEqual({
      host: 'prism-spinner-pulse',
      svg: 'none',
      arc: 'none',
    });
  });
});

axeInThemes(
  'spinner',
  '<prism-spinner></prism-spinner><prism-spinner label="Loading the spectrum"></prism-spinner>',
  setup,
);
