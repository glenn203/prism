import { expect, test, type Page } from '@playwright/test';
import { captureSubmit, mount, submitted } from '../../test/fixture.js';
import { formContract } from '../../test/form.js';
import { axeInThemes } from '../../test/axe.js';

const withTheme = async (page: Page) => {
  await page.addStyleTag({ path: 'src/tokens/tokens.css' });
  await page.addStyleTag({ path: 'src/theme/theme.css' });
};

async function setup(page: Page, markup: string) {
  await mount(page, markup);
  await withTheme(page);
}

test('SearchInput: searchbox role, clear button, Escape, search event', async ({
  page,
}) => {
  await mount(
    page,
    `<form><prism-search-input label="Search" name="q"></prism-search-input></form>`,
  );
  await captureSubmit(page);
  const box = page.getByRole('searchbox', { name: 'Search' });
  const clear = page.getByRole('button', { name: 'Clear search' });
  await expect(box).toBeVisible();
  await expect(clear).toBeHidden();
  await box.fill('lit');
  await expect(clear).toBeVisible();
  await clear.click();
  await expect(box).toHaveValue('');
  await expect(box).toBeFocused();
  await expect(clear).toBeHidden();
  await box.fill('again');
  await page.keyboard.press('Escape');
  await expect(box).toHaveValue('');
  await expect(box).toBeFocused();
  await page.evaluate(() =>
    document
      .querySelector('prism-search-input')!
      .addEventListener('prism-search-input-submit', (e) => {
        (window as unknown as { got: unknown }).got = (e as CustomEvent).detail;
      }),
  );
  await box.fill('query');
  await page.keyboard.press('Enter');
  expect(
    await page.evaluate(() => (window as unknown as { got: unknown }).got),
  ).toEqual({ value: 'query' });
  expect(await submitted(page)).toEqual({ q: 'query' });
});

test('SearchInput: cancelling search skips form submit', async ({ page }) => {
  await mount(
    page,
    `<form><prism-search-input label="Search" name="q"></prism-search-input></form>`,
  );
  await captureSubmit(page);
  await page.evaluate(() =>
    document
      .querySelector('prism-search-input')!
      .addEventListener('prism-search-input-submit', (e) => e.preventDefault()),
  );
  await page.getByRole('searchbox').fill('x');
  await page.keyboard.press('Enter');
  expect(await submitted(page)).toBeUndefined();
});

axeInThemes(
  'search input',
  `<form><prism-search-input label="Search the catalogue" name="q"></prism-search-input></form>`,
  setup,
);

formContract({ tag: 'prism-search-input', set: 'value', value: 'ok' });
