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

test('TextArea: rows, autosize grows, no Enter submit, polite counter', async ({
  page,
}) => {
  await mount(
    page,
    `<form><prism-text-area label="Bio" name="bio" rows="2" autosize counter maxlength="40"></prism-text-area></form>`,
  );
  await captureSubmit(page);
  const ta = page.getByRole('textbox', { name: 'Bio' });
  await expect(ta).toHaveAttribute('rows', '2');
  const h0 = (await ta.boundingBox())!.height;
  await ta.focus();
  await page.keyboard.type('one');
  await page.keyboard.press('Enter');
  await page.keyboard.type('two');
  await page.keyboard.press('Enter');
  await page.keyboard.type('three');
  await page.keyboard.press('Enter');
  await page.keyboard.type('four');
  expect(await submitted(page)).toBeUndefined();
  expect((await ta.boundingBox())!.height).toBeGreaterThan(h0);
  const counter = page.locator('prism-text-area').locator('[part="counter"]');
  await expect(counter).toHaveText('18 / 40');
  await expect(counter).toHaveAttribute('aria-hidden', 'true');
  const status = page.locator('prism-text-area').getByRole('status');
  await expect(status).toHaveText(''); // quiet while plenty remain
  await ta.fill('x'.repeat(35));
  await expect(status).toHaveText('5 characters remaining.');
  await ta.fill('x'.repeat(40));
  await expect(status).toHaveText('Character limit reached, 40 of 40.');
});

axeInThemes(
  'text area',
  `<prism-text-area label="Lens notes" name="notes" rows="3"></prism-text-area>`,
  setup,
);

formContract({ tag: 'prism-text-area', set: 'value', value: 'ok' });
