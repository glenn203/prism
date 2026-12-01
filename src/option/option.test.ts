import { expect, test, type Page } from '@playwright/test';
import { mount } from '../../test/fixture.js';
import { axeInThemes } from '../../test/axe.js';

const withTheme = async (page: Page) => {
  await page.addStyleTag({ path: 'src/tokens/tokens.css' });
  await page.addStyleTag({ path: 'src/theme/theme.css' });
};

async function setup(page: Page, markup: string) {
  await mount(page, markup);
  await withTheme(page);
}

const LENSES = `
  <prism-option value="50">50mm</prism-option>
  <prism-option value="85">85mm</prism-option>
  <prism-option value="135" disabled>135mm</prism-option>`;

test('resolved value falls back to the text; label overrides the visible text', async ({
  page,
}) => {
  await mount(
    page,
    `<prism-option id="a" value="50">50mm</prism-option>
     <prism-option id="b">85mm</prism-option>
     <prism-option id="c" value="135" label="135mm prime">135</prism-option>`,
  );
  const got = await page.evaluate(() =>
    ['a', 'b', 'c'].map((id) => {
      const el = document.getElementById(id) as HTMLElement & {
        resolvedValue: string;
        text: string;
      };
      return { value: el.resolvedValue, text: el.text };
    }),
  );
  expect(got).toEqual([
    { value: '50', text: '50mm' },
    { value: '85mm', text: '85mm' },
    { value: '135', text: '135mm prime' },
  ]);
});

test("disabling an option updates the select's native option", async ({
  page,
}) => {
  await mount(
    page,
    `<prism-select id="s" label="Focal length">${LENSES}</prism-select>`,
  );
  const native = () =>
    page.evaluate(() =>
      [
        ...document
          .querySelector('prism-select')!
          .shadowRoot!.querySelectorAll('option'),
      ].map((o) => ({
        value: o.value,
        text: o.textContent?.trim(),
        disabled: o.disabled,
      })),
    );
  const first = await native();
  expect(first.some((o) => o.value === '135' && o.disabled)).toBe(true);

  await page.evaluate(async () => {
    const el = document.querySelector(
      'prism-option[value="85"]',
    ) as HTMLElement & {
      disabled: boolean;
      updateComplete: Promise<unknown>;
    };
    el.disabled = true;
    await el.updateComplete;
    const select = document.querySelector('prism-select') as HTMLElement & {
      updateComplete: Promise<unknown>;
    };
    await select.updateComplete;
  });
  expect((await native()).find((o) => o.value === '85')?.disabled).toBe(true);
});

axeInThemes(
  'option',
  `<prism-select label="Focal length">${LENSES}</prism-select>`,
  setup,
);
