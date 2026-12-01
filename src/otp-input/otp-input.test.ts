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

test('OtpInput: one real input with autofill attrs, typing, paste, backspace, prism-otp-input-complete', async ({
  page,
}) => {
  await mount(
    page,
    `<form><prism-otp-input label="Code" name="otp" required></prism-otp-input></form>`,
  );
  const box = page.getByRole('textbox', { name: 'Code' });
  await expect(page.locator('prism-otp-input').locator('input')).toHaveCount(1);
  for (const [k, v] of Object.entries({
    autocomplete: 'one-time-code',
    inputmode: 'numeric',
    maxlength: '6',
    pattern: '\\d{6}',
  }))
    await expect(box).toHaveAttribute(k, v);
  const cells = (): Promise<(string | null)[]> =>
    page
      .locator('prism-otp-input')
      .evaluate((el) =>
        [...el.shadowRoot!.querySelectorAll('[part~="cell"]')].map(
          (c) => c.textContent,
        ),
      );
  expect((await cells()).length).toBe(6);
  await page.evaluate(() =>
    document
      .querySelector('prism-otp-input')!
      .addEventListener('prism-otp-input-complete', (e) => {
        const w = window as unknown as { done?: unknown[] };
        (w.done ??= []).push((e as CustomEvent).detail);
      }),
  );
  await box.focus();
  await page.keyboard.type('12x3');
  expect(await cells()).toEqual(['1', '2', '3', '', '', '']);
  await expect(page.locator('prism-otp-input')).toHaveJSProperty(
    'validationMessage',
    'Enter all 6 digits.',
  );
  await page.keyboard.press('Backspace');
  await expect(box).toHaveValue('12');
  await box.evaluate((el) => {
    const dt = new DataTransfer();
    dt.setData('text', '987-654');
    el.dispatchEvent(
      new ClipboardEvent('paste', {
        clipboardData: dt,
        bubbles: true,
        cancelable: true,
      }),
    );
  });
  await expect(box).toHaveValue('987654');
  expect(await cells()).toEqual(['9', '8', '7', '6', '5', '4']);
  expect(
    await page.evaluate(() => (window as unknown as { done: unknown }).done),
  ).toEqual([{ value: '987654' }]);
  await expect(page.locator('prism-otp-input')).toHaveJSProperty(
    'validationMessage',
    '',
  );
  // Active cell follows the caret.
  await page.keyboard.press('Backspace');
  const active = await page
    .locator('prism-otp-input')
    .evaluate((el) =>
      [...el.shadowRoot!.querySelectorAll('[part~="cell"]')].findIndex((c) =>
        c.getAttribute('part')!.includes('cell-active'),
      ),
    );
  expect(active).toBe(5);
});

test('OtpInput error is red text only, 5px below the boxes, clears the focus ring', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await mount(
    page,
    `<prism-otp-input label="Code" required><span slot="description">Sent to you.</span><span slot="error">Enter the 6-digit code.</span></prism-otp-input>
     <prism-text-input label="Other" required><span slot="error">E</span></prism-text-input>`,
  );
  await withTheme(page);
  await page.evaluate(() =>
    document
      .querySelectorAll<HTMLElement & { checkValidity(): boolean }>(
        '[required]',
      )
      .forEach((e) => e.checkValidity()),
  );
  const box = page.getByRole('textbox', { name: 'Code' });
  await box.focus();
  const g = await page.locator('prism-otp-input').evaluate((el) => {
    const r = el.shadowRoot!;
    const err = r.querySelector<HTMLElement>('[part="message-box"]')!;
    const cs = getComputedStyle(err);
    const before = getComputedStyle(err, '::before').content;
    const cells = r.querySelector('[part~="cells"]')!.getBoundingClientRect();
    const active = r.querySelector('[part~="cell-active"]')!;
    const ring = getComputedStyle(active).boxShadow;
    const probe = document.createElement('span');
    probe.style.color = 'var(--prism-color-danger-text)';
    document.body.append(probe);
    const dangerText = getComputedStyle(probe).color;
    probe.remove();
    return {
      bg: cs.backgroundColor,
      padding: cs.padding,
      marginTop: cs.marginTop,
      marginInline: [cs.marginLeft, cs.marginRight],
      radius: cs.borderBottomLeftRadius,
      before,
      color: cs.color,
      dangerText,
      font: [cs.fontSize, cs.lineHeight, cs.fontWeight],
      gap: err.getBoundingClientRect().top - cells.bottom,
      ring,
      descHidden: r
        .querySelector('[part="description"]')!
        .hasAttribute('hidden'),
    };
  });
  expect(g.bg).toBe('rgba(0, 0, 0, 0)');
  expect(g.padding).toBe('0px');
  expect(g.marginTop).toBe('5px');
  expect(g.marginInline).toEqual(['0px', '0px']);
  expect(g.radius).toBe('0px');
  expect(g.before).toBe('none');
  expect(g.color).toBe(g.dangerText);
  expect(g.font).toEqual(['12px', '16px', '400']);
  expect(g.gap).toBe(5); // ring reaches 4px → clears by 1px
  expect(g.ring).toMatch(/4px/);
  expect(g.descHidden).toBe(true);
  await expect(box).toHaveAccessibleDescription('Enter the 6-digit code.');
  // Other inputs keep the attached box.
  const other = await page
    .locator('prism-text-input')
    .evaluate(
      (el) =>
        getComputedStyle(el.shadowRoot!.querySelector('[part="message-box"]')!)
          .backgroundColor,
    );
  expect(other).not.toBe('rgba(0, 0, 0, 0)');
});

test('OtpInput description sits 4px below the boxes', async ({ page }) => {
  await mount(
    page,
    `<prism-otp-input label="Code"><span slot="description">Sent.</span></prism-otp-input>`,
  );
  await withTheme(page);
  const gap = await page.locator('prism-otp-input').evaluate((el) => {
    const r = el.shadowRoot!;
    return (
      r.querySelector('[part="description"]')!.getBoundingClientRect().top -
      r.querySelector('[part~="cells"]')!.getBoundingClientRect().bottom
    );
  });
  expect(gap).toBe(4);
});

axeInThemes(
  'otp input',
  `<prism-otp-input label="Access code" name="otp" required>
    <span slot="error">Enter the 6-digit code.</span>
  </prism-otp-input>`,
  setup,
);

formContract({ tag: 'prism-otp-input', set: 'value', value: '123456' });
