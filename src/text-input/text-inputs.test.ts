import { expect, test, type Page } from '@playwright/test';
import { captureSubmit, mount, submitted } from '../../test/fixture.js';
import { formContract } from '../../test/form.js';
import { axe } from '../../test/axe.js';

const withTheme = async (page: Page) => {
  await page.addStyleTag({ path: 'src/tokens/tokens.css' });
  await page.addStyleTag({ path: 'src/theme/theme.css' });
};
const native = (page: Page, sel: string) =>
  page.locator(sel).locator('input, textarea').first();

const ALL = `
  <prism-text-input label="Email" type="email" name="email" autocomplete="email" required><span slot="description">Receipts only.</span><span slot="error">Enter an email.</span></prism-text-input>
  <prism-password-input label="Password" name="pw" required></prism-password-input>
  <prism-search-input label="Search" name="q"></prism-search-input>
  <prism-otp-input label="Code" name="otp" required><span slot="error">Enter the code.</span></prism-otp-input>
  <prism-text-area label="Bio" name="bio" maxlength="40" counter></prism-text-area>`;

test('axe: no WCAG A/AA violations, valid and invalid', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' }); // no mid-fade samples
  await mount(page, `<form>${ALL}</form>`);
  await withTheme(page);
  expect(await axe(page)).toEqual([]);
  await page.evaluate(() =>
    document
      .querySelectorAll<HTMLElement & { checkValidity(): boolean }>(
        '[required]',
      )
      .forEach((e) => e.checkValidity()),
  );
  expect(await axe(page)).toEqual([]);
});

test('all: label 2px above, description 4px below, shared error box', async ({
  page,
}) => {
  await mount(
    page,
    ['text-input', 'password-input', 'search-input', 'text-area']
      .map(
        (t) =>
          `<prism-${t} label="L" required><span slot="description">D</span><span slot="error">E</span></prism-${t}>`,
      )
      .join(''),
  );
  await withTheme(page);
  for (const t of [
    'text-input',
    'password-input',
    'search-input',
    'text-area',
  ]) {
    const g = await page.locator(`prism-${t}`).evaluate((el) => {
      const r = el.shadowRoot!;
      const q = (p: string) =>
        r.querySelector(`[part="${p}"]`)!.getBoundingClientRect();
      return {
        label: q('input').top - q('label').bottom,
        desc: q('description').top - q('input').bottom,
      };
    });
    expect(g, t).toEqual({ label: 2, desc: 4 });
    await page
      .locator(`prism-${t}`)
      .evaluate((e: HTMLElement & { checkValidity(): boolean }) =>
        e.checkValidity(),
      );
    const err = await page.locator(`prism-${t}`).evaluate((el) => {
      const s = getComputedStyle(
        el.shadowRoot!.querySelector('[part="message-box"]')!,
      );
      return [
        s.paddingTop,
        s.paddingRight,
        s.paddingBottom,
        s.marginTop,
        s.borderBottomLeftRadius,
      ];
    });
    expect(err, t).toEqual(['17px', '12px', '12px', '-5px', '5px']);
  }
});

test('focus ring grows in on the spring for every input', async ({ page }) => {
  await mount(page, ALL);
  await withTheme(page);
  for (const t of [
    'text-input',
    'password-input',
    'search-input',
    'text-area',
  ]) {
    const tf = await page
      .locator(`prism-${t}`)
      .evaluate(
        (el) =>
          getComputedStyle(el.shadowRoot!.querySelector('[part="input"]')!)
            .transitionTimingFunction,
      );
    expect(tf, t).toContain('linear(');
  }
  await page.emulateMedia({ reducedMotion: 'reduce' }); // read the settled ring
  await native(page, 'prism-text-input').focus();
  const ring = await page
    .locator('prism-text-input')
    .evaluate(
      (el) =>
        getComputedStyle(el.shadowRoot!.querySelector('[part="input"]')!)
          .boxShadow,
    );
  expect(ring).toMatch(/4px/);
});

test('form submit + reset across the family', async ({ page }) => {
  await mount(
    page,
    `<form>
      <prism-text-input label="Name" name="name" value="Ada"></prism-text-input>
      <prism-password-input label="Password" name="pw"></prism-password-input>
      <prism-search-input label="Search" name="q"></prism-search-input>
      <prism-otp-input label="Code" name="otp" required><span slot="error">Enter the code.</span></prism-otp-input>
      <prism-text-area label="Bio" name="bio"></prism-text-area>
      <prism-text-input label="Off" name="off" value="x" disabled></prism-text-input>
      <button>Go</button></form>`,
  );
  await captureSubmit(page);
  await native(page, 'prism-text-input[name="name"]').fill('Grace');
  await native(page, 'prism-password-input').fill('s3cret!');
  await native(page, 'prism-search-input').fill('lit');
  await native(page, 'prism-otp-input').fill('123456');
  await native(page, 'prism-text-area').fill('line 1\nline 2');
  await page.getByRole('button', { name: 'Go' }).click();
  expect(await submitted(page)).toEqual({
    name: 'Grace',
    pw: 's3cret!',
    q: 'lit',
    otp: '123456',
    bio: 'line 1\nline 2',
  });
  await page.evaluate(() => document.querySelector('form')!.reset());
  const vals = await page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement & { value: string }>('form > *')]
      .filter((e) => 'value' in e && e.localName.startsWith('prism'))
      .map((e) => e.value),
  );
  expect(vals).toEqual(['Ada', '', '', '', '', 'x']);
});

test('required / readonly / disabled behave natively', async ({ page }) => {
  await mount(
    page,
    `<form><prism-text-input label="A" name="a" required></prism-text-input>
     <prism-text-area label="B" name="b" readonly value="ro"></prism-text-area>
     <prism-search-input label="C" name="c" disabled value="dis"></prism-search-input></form>`,
  );
  const ok = await page.evaluate(() =>
    document.querySelector('form')!.checkValidity(),
  );
  expect(ok).toBe(false);
  await expect(native(page, 'prism-text-input')).toHaveAttribute(
    'required',
    '',
  );
  await expect(native(page, 'prism-text-area')).toHaveAttribute('readonly', '');
  await expect(native(page, 'prism-search-input')).toBeDisabled();
  await expect(page.getByRole('button', { name: 'Clear search' })).toBeHidden();
  await expect(page.locator('prism-text-input')).toHaveJSProperty(
    'validationMessage',
    'Please fill out this field.',
  );
});

test('inside a disabled card, a disabled text-input stays at 0.5 overall', async ({
  page,
}) => {
  await mount(
    page,
    `<prism-text-input id="alone" label="Alone" disabled value="x"></prism-text-input>
     <prism-card id="card" disabled>
       <prism-text-input id="boxed" label="Boxed" disabled value="x"></prism-text-input>
     </prism-card>`,
  );
  await withTheme(page);
  const opacity = (id: string) =>
    page.locator(id).evaluate((el) => Number(getComputedStyle(el).opacity));
  expect(await opacity('#alone')).toBe(0.5);
  expect(await opacity('#card')).toBe(0.5);
  expect(await opacity('#boxed')).toBe(1);
});

test('TextInput: type, inputmode, pattern, min/maxlength, autocomplete passthrough', async ({
  page,
}) => {
  await mount(
    page,
    `<prism-text-input label="Phone" type="tel" inputmode="tel" autocomplete="tel" pattern="[0-9 ]+" minlength="3" maxlength="12"></prism-text-input>
     <prism-text-input label="Site" type="url"></prism-text-input>
     <prism-text-input label="Plain"></prism-text-input>`,
  );
  const tel = native(page, 'prism-text-input[type="tel"]');
  for (const [k, v] of Object.entries({
    type: 'tel',
    inputmode: 'tel',
    autocomplete: 'tel',
    pattern: '[0-9 ]+',
    minlength: '3',
    maxlength: '12',
  }))
    await expect(tel).toHaveAttribute(k, v);
  await expect(native(page, 'prism-text-input[type="url"]')).toHaveJSProperty(
    'type',
    'url',
  );
  // No autocomplete attribute unless asked for: the browser default applies.
  await expect(
    native(page, 'prism-text-input[label="Plain"]'),
  ).not.toHaveAttribute('autocomplete', /.*/);
  await tel.fill('abc');
  await tel.blur();
  const mismatch = await page
    .locator('prism-text-input[type="tel"]')
    .evaluate(
      (e: HTMLElement & { validity: ValidityState }) =>
        e.validity.patternMismatch,
    );
  expect(mismatch).toBe(true);
});

test('densities × sizes: every control (and OTP box) matches the control-height token', async ({
  page,
}) => {
  const tags = ['text-input', 'password-input', 'search-input', 'otp-input'];
  await mount(
    page,
    ['compact', 'default', 'comfortable']
      .flatMap((d) =>
        ['sm', 'md', 'lg'].map(
          (s) =>
            `<div data-prism-density="${d}" data-prism-size="${s}">${tags
              .map((t) => `<prism-${t} label="x" size="${s}"></prism-${t}>`)
              .join('')}</div>`,
        ),
      )
      .join(''),
  );
  await withTheme(page);
  const rows = await page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>('[data-prism-size]')].map(
      (row) => {
        const probe = document.createElement('div');
        probe.style.blockSize = `var(--prism-control-height-${row.dataset.prismSize})`;
        row.append(probe);
        const want = probe.getBoundingClientRect().height;
        probe.remove();
        const got = [...row.children].map((el) => {
          const t = el.shadowRoot!.querySelector(
            '[part="input"], [part~="cell"]',
          )!;
          return t.getBoundingClientRect().height;
        });
        return { want, got };
      },
    ),
  );
  for (const r of rows) for (const h of r.got) expect(h).toBe(r.want);
});

for (const tag of ['prism-text-input'] as const)
  formContract({ tag, set: 'value', value: 'ok' });
