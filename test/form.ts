import { expect, test } from '@playwright/test';
import { mount } from './fixture.js';

/** One form control under the shared contract (coding rule X-2). */
export interface FormContractSpec {
  tag: string;
  /** Children such as options, radios or segments. */
  inner?: string;
  /** How code makes the control valid: set `value`, or set `checked`. */
  set: 'value' | 'checked';
  /** What the valid control submits, and the state string restore takes. */
  value: string;
}

interface Control extends HTMLElement {
  name: string;
  value: string;
  checked: boolean;
  readonly isDisabled: boolean;
  readonly validity: ValidityState;
  readonly validationMessage: string;
  readonly willValidate: boolean;
  readonly labels: NodeList;
  readonly updateComplete: Promise<unknown>;
  checkValidity(): boolean;
  setCustomValidity(message: string): void;
  formStateRestoreCallback(state: string): void;
}

/** Registers the form-contract tests for one control. */
export function formContract(spec: FormContractSpec): void {
  const { tag, inner = '', set, value } = spec;
  const host = (attrs = '') =>
    `<${tag} id="c" name="n" label="Field" ${attrs}>${inner}</${tag}>`;

  const data = () =>
    Object.fromEntries(new FormData(document.querySelector('form')!));

  test.describe(`${tag}: form contract`, () => {
    test('focus and select do not throw before the control is connected', async ({
      page,
    }) => {
      await mount(page, '');
      await page.evaluate(async (name) => {
        await customElements.whenDefined(name);
        const el = document.createElement(name) as HTMLElement & {
          select?: () => void;
        };
        el.focus();
        el.select?.();
      }, tag);
    });

    test('willValidate and labels', async ({ page }) => {
      await mount(page, `<form><label for="c">Outer</label>${host()}</form>`);
      const got = await page
        .locator('#c')
        .evaluate((el: Control) => [el.willValidate, el.labels.length]);
      expect(got).toEqual([true, 1]);
    });

    test('setCustomValidity sets and clears customError', async ({ page }) => {
      await mount(page, `<form>${host()}</form>`);
      const after = (message: string) =>
        page.locator('#c').evaluate(async (el: Control, m) => {
          el.setCustomValidity(m);
          await el.updateComplete;
          return [
            el.validity.customError,
            el.validationMessage,
            el.checkValidity(),
          ];
        }, message);
      expect(await after('x')).toEqual([true, 'x', false]);
      expect(await after('')).toEqual([false, '', true]);
    });

    test('required blocks until set, then submits name and value', async ({
      page,
    }) => {
      await mount(page, `<form>${host('required')}</form>`);
      const c = page.locator('#c');
      expect(
        await c.evaluate((el: Control) => [
          el.validity.valueMissing,
          el.checkValidity(),
        ]),
      ).toEqual([true, false]);
      await c.evaluate(
        async (el: Control, [how, v]) => {
          if (how === 'checked') el.checked = true;
          else el.value = v;
          await el.updateComplete;
        },
        [set, value] as const,
      );
      expect(await c.evaluate((el: Control) => el.checkValidity())).toBe(true);
      expect(await page.evaluate(data)).toEqual({ n: value });
    });

    test('a name set as a property is submitted', async ({ page }) => {
      await mount(
        page,
        `<form><${tag} id="c" label="Field">${inner}</${tag}></form>`,
      );
      const c = page.locator('#c');
      await c.evaluate(
        async (el: Control, [how, v]) => {
          el.name = 'q';
          if (how === 'checked') el.checked = true;
          else el.value = v;
          await el.updateComplete;
        },
        [set, value] as const,
      );
      expect(await page.evaluate(data)).toEqual({ q: value });
      await c.evaluate(async (el: Control) => {
        el.name = '';
        await el.updateComplete;
      });
      expect(await c.evaluate((el) => el.hasAttribute('name'))).toBe(false);
      expect(await page.evaluate(data)).toEqual({});
    });

    test('reset returns to the default; restore brings the state back', async ({
      page,
    }) => {
      await mount(page, `<form>${host()}</form>`);
      const c = page.locator('#c');
      await c.evaluate(
        async (el: Control, [how, v]) => {
          if (how === 'checked') el.checked = true;
          else el.value = v;
          await el.updateComplete;
          el.closest('form')!.reset();
          await el.updateComplete;
        },
        [set, value] as const,
      );
      // Off checkboxes are omitted; empty text and select still appear as "".
      expect(
        await c.evaluate(
          (el: Control, how) =>
            how === 'checked' ? !el.checked : el.value === '',
          set,
        ),
      ).toBe(true);
      await c.evaluate(async (el: Control, v) => {
        el.formStateRestoreCallback(v);
        await el.updateComplete;
      }, value);
      expect(await page.evaluate(data)).toEqual({ n: value });
    });

    test('a disabled fieldset disables it and leaves it out of the form', async ({
      page,
    }) => {
      await mount(
        page,
        `<form><fieldset disabled>${host('required')}</fieldset></form>`,
      );
      const c = page.locator('#c');
      expect(
        await c.evaluate((el: Control) => [
          el.isDisabled,
          el.matches(':state(disabled)'),
          el.willValidate,
          el.validity.valid,
        ]),
      ).toEqual([true, true, false, true]);
      expect(await page.evaluate(data)).toEqual({});
    });
  });
}
