import { expect, test, type Page } from '@playwright/test';
import { mount } from '../../test/fixture.js';
import { axeInThemes } from '../../test/axe.js';

async function setup(page: Page, markup: string) {
  await mount(page, markup);
  await page.addStyleTag({ path: 'src/tokens/tokens.css' });
  await page.addStyleTag({ path: 'src/theme/theme.css' });
  await page.evaluate(
    () => new Promise((r) => requestAnimationFrame(() => setTimeout(r, 60))),
  );
}

const BUTTON = `<button type="button" id="b">
  <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
    <circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" stroke-width="2"></circle>
  </svg>
  <span class="prism-visually-hidden">Close the aperture</span>
</button>`;

const SKIP = `<button type="button" id="start">Start</button>
<a class="prism-visually-hidden-focusable" href="#main" id="skip">Skip to the spectrum</a>
<main id="main">Spectrum</main>`;

function hiddenLook(cs: Record<string, string>) {
  return {
    position: cs.position,
    width: cs.width,
    height: cs.height,
    overflow: cs.overflow,
    clipPath: cs.clipPath,
    whiteSpace: cs.whiteSpace,
    padding: cs.padding,
  };
}

test.describe('visually hidden utilities', () => {
  test('prism-visually-hidden clips the text and keeps it for assistive tech', async ({
    page,
  }) => {
    await setup(page, BUTTON);
    const cs = await page
      .locator('#b .prism-visually-hidden')
      .evaluate((el) => {
        const s = getComputedStyle(el);
        return {
          position: s.position,
          width: s.width,
          height: s.height,
          margin: s.margin,
          overflow: s.overflow,
          clipPath: s.clipPath,
          whiteSpace: s.whiteSpace,
          padding: s.padding,
          borderWidth: s.borderWidth,
          display: s.display,
          visibility: s.visibility,
        };
      });
    expect(hiddenLook(cs)).toEqual({
      position: 'absolute',
      width: '1px',
      height: '1px',
      overflow: 'hidden',
      clipPath: 'inset(50%)',
      whiteSpace: 'nowrap',
      padding: '0px',
    });
    expect(cs.margin).toMatch(/-1px/);
    expect(cs.borderWidth).toMatch(/^0px/);
    expect(cs.display).not.toBe('none');
    expect(cs.visibility).not.toBe('hidden');
    await expect(
      page.getByRole('button', { name: 'Close the aperture' }),
    ).toHaveCount(1);
    await expect(page.locator('#b')).toHaveAccessibleName('Close the aperture');
  });

  test('prism-visually-hidden-focusable is hidden until focused', async ({
    page,
  }) => {
    await setup(page, SKIP);
    const rest = await page.locator('#skip').evaluate((el) => {
      const s = getComputedStyle(el);
      return {
        position: s.position,
        width: s.width,
        height: s.height,
        overflow: s.overflow,
        clipPath: s.clipPath,
        whiteSpace: s.whiteSpace,
        padding: s.padding,
        display: s.display,
        visibility: s.visibility,
      };
    });
    expect(hiddenLook(rest)).toEqual({
      position: 'absolute',
      width: '1px',
      height: '1px',
      overflow: 'hidden',
      clipPath: 'inset(50%)',
      whiteSpace: 'nowrap',
      padding: '0px',
    });
    expect(rest.display).not.toBe('none');
    expect(rest.visibility).not.toBe('hidden');

    await page.locator('#start').focus();
    await page.keyboard.press('Tab');
    await expect(page.locator('#skip')).toBeFocused();
    const shown = await page.locator('#skip').evaluate((el) => {
      const s = getComputedStyle(el);
      const box = el.getBoundingClientRect();
      return {
        position: s.position,
        overflow: s.overflow,
        clipPath: s.clipPath,
        whiteSpace: s.whiteSpace,
        margin: s.margin,
        width: s.width,
        height: s.height,
        boxW: box.width,
        boxH: box.height,
        focusVisible: el.matches(':focus-visible'),
      };
    });
    expect(shown.focusVisible).toBe(true);
    expect(shown.position).toBe('static');
    expect(shown.overflow).toBe('visible');
    expect(shown.clipPath).toBe('none');
    expect(shown.whiteSpace).toBe('normal');
    expect(shown.margin).toMatch(/^0px/);
    // An inline link's computed width/height stay `auto`.
    expect(shown.width).toBe('auto');
    expect(shown.height).toBe('auto');
    expect(shown.boxW).toBeGreaterThan(1);
    expect(shown.boxH).toBeGreaterThan(1);
    await expect(
      page.getByRole('link', { name: 'Skip to the spectrum' }),
    ).toHaveCount(1);
  });
});

axeInThemes(
  'visually-hidden',
  `${BUTTON}
   ${SKIP}`,
  setup,
);
