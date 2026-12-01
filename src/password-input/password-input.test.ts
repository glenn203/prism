import { expect, test, type Page } from '@playwright/test';
import { mount } from '../../test/fixture.js';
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

test('PasswordInput: toggle a11y, keeps caret + selection, autocomplete, no leakage', async ({
  page,
}) => {
  await mount(
    page,
    `<form><prism-password-input label="Password" name="pw" value="hunter22"></prism-password-input>
     <prism-password-input label="New password" autocomplete="new-password"></prism-password-input></form>`,
  );
  const host = page.locator('prism-password-input').first();
  const input = page.getByLabel('Password', { exact: true });
  const toggle = host.getByRole('button', { name: 'Show password' });
  await expect(input).toHaveAttribute('type', 'password');
  await expect(input).toHaveAttribute('autocomplete', 'current-password');
  await expect(input).toHaveAttribute('spellcheck', 'false');
  await expect(
    page.getByLabel('New password', { exact: true }),
  ).toHaveAttribute('autocomplete', 'new-password');
  await expect(toggle).toHaveAttribute('aria-pressed', 'false');
  await input.fill('topsecret');
  await expect(host).not.toHaveAttribute('value', 'topsecret');
  await input.focus();
  await input.evaluate((e: HTMLInputElement) => e.setSelectionRange(3, 7));
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-pressed', 'true');
  await expect(input).toHaveAttribute('type', 'text');
  await expect(input).toBeFocused();
  const sel: (number | null)[] = await input.evaluate((e: HTMLInputElement) => [
    e.selectionStart,
    e.selectionEnd,
  ]);
  expect(sel).toEqual([3, 7]);
  await page.keyboard.press('Tab');
  await expect(toggle).toBeFocused();
  await page.keyboard.press('Space');
  await expect(input).toHaveAttribute('type', 'password');
  await toggle.click();
  await page.evaluate(() => document.querySelector('form')!.reset());
  await expect(input).toHaveAttribute('type', 'password');
});

axeInThemes(
  'password input',
  `<prism-password-input label="Vault password" name="pw"></prism-password-input>`,
  setup,
);

formContract({ tag: 'prism-password-input', set: 'value', value: 'ok' });
