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
const box = (page: Page, sel: string) =>
  page.locator(sel).evaluate((el) => {
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el.shadowRoot!.querySelector('[part="base"]')!);
    return { w: r.width, h: r.height, bg: cs.backgroundColor, color: cs.color };
  });

test.describe('prism-badge', () => {
  test('count: the number, inside the control it counts, which reads "Updates 48"', async ({
    page,
  }) => {
    const errors = await setup(
      page,
      '<prism-button id="b" variant="ghost">Updates <prism-badge count="48"></prism-badge></prism-button>',
    );
    expect(errors).toEqual([]);
    await expect(page.getByRole('button', { name: 'Updates 48' })).toHaveCount(
      1,
    );
  });

  test('over the cap it shows 99+ and says "more than 99" to a screen reader', async ({
    page,
  }) => {
    await setup(
      page,
      '<prism-button variant="ghost">Resources <prism-badge id="b" count="128"></prism-badge></prism-button>',
    );
    const r = await page.locator('#b').evaluate((el) => {
      const base = el.shadowRoot!.querySelector('[part="base"]')!;
      return {
        visible: base.querySelector('[aria-hidden="true"]')!.textContent,
        spoken: base.querySelector('.visually-hidden')!.textContent,
      };
    });
    expect(r).toEqual({ visible: '99+', spoken: 'more than 99' });
    await expect(
      page.getByRole('button', { name: 'Resources more than 99' }),
    ).toHaveCount(1);
  });

  test('the cap is a prop', async ({ page }) => {
    await setup(page, '<prism-badge id="b" count="12" max="9"></prism-badge>');
    expect(
      await page.locator('#b').evaluate((el) => el.shadowRoot!.textContent),
    ).toContain('9+');
  });

  test('a zero count is hidden unless show-zero', async ({ page }) => {
    await setup(
      page,
      '<prism-badge id="a" count="0"></prism-badge><prism-badge id="b" count="0" show-zero></prism-badge>',
    );
    expect((await box(page, '#a')).w).toBe(0);
    expect((await box(page, '#b')).w).toBeGreaterThan(0);
  });

  test('tone overrides the default', async ({ page }) => {
    await setup(
      page,
      '<prism-badge id="b" count="3" tone="danger"></prism-badge>',
    );
    expect(
      await page
        .locator('#b')
        .evaluate((el) => el.matches(':state(tone-danger)')),
    ).toBe(true);
    expect(await page.locator('#b').getAttribute('data-prism-tone')).toBeNull();
  });
});

axeInThemes(
  'badge',
  `<prism-button variant="ghost">Updates <prism-badge count="12"></prism-badge></prism-button>
   <prism-badge count="3" tone="danger"></prism-badge>`,
  setup,
);
