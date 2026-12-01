import { expect, test, type Page } from '@playwright/test';
import { axe } from '../../test/axe.js';
import { mount } from '../../test/fixture.js';

async function setup(page: Page, markup: string) {
  const errors: string[] = [];
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  await mount(page, markup);
  await page.addStyleTag({ path: 'src/tokens/tokens.css' });
  await page.addStyleTag({ path: 'src/theme/theme.css' });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.evaluate(
    () => new Promise((r) => requestAnimationFrame(() => setTimeout(r, 60))),
  );
  return errors;
}

const group = `
  <prism-tag-group id="g" label="Topics">
    <prism-tag dismissible>Aperture</prism-tag>
    <prism-tag dismissible>Prism</prism-tag>
    <prism-tag dismissible>Refraction-7</prism-tag>
    <span slot="empty">No topics yet</span>
  </prism-tag-group>`;

test.describe('prism-tag-group', () => {
  test('renders a labelled list of tags', async ({ page }) => {
    const errors = await setup(
      page,
      `<prism-tag-group id="g" label="Lens coatings">
        <prism-tag>Anti-glare</prism-tag>
        <prism-tag>Blue-light</prism-tag>
        <prism-tag intent="info">Polarized</prism-tag>
      </prism-tag-group>`,
    );
    expect(errors).toEqual([]);
    const r = await page.locator('#g').evaluate((el) => {
      const root = el.shadowRoot!;
      const list = root.querySelector('[part="list"]')!;
      return {
        list: list.localName,
        items: list.querySelectorAll('[part="item"]').length,
        labelled: list.getAttribute('aria-labelledby'),
        label: root.querySelector('[part="label"]')?.textContent,
      };
    });
    expect(r.list).toBe('ul');
    expect(r.items).toBe(3);
    expect(r.labelled).toBeTruthy();
    expect(r.label).toBe('Lens coatings');
    await expect(page.getByText('Anti-glare')).toBeVisible();
  });

  test('read-only tags are not a tab stop', async ({ page }) => {
    await setup(
      page,
      `<prism-tag-group id="g" label="Coatings">
        <prism-tag>Anti-glare</prism-tag>
        <prism-tag>Blue-light</prism-tag>
      </prism-tag-group>
      <button id="after">After</button>`,
    );
    await page.keyboard.press('Tab');
    expect(await page.evaluate(() => document.activeElement?.id)).toBe('after');
  });

  test('roving focus: one tab stop, arrows, Home and End', async ({ page }) => {
    await setup(page, `${group}<button id="after">After</button>`);
    await page.keyboard.press('Tab');
    expect(
      await page.evaluate(() =>
        (document.activeElement as HTMLElement | null)?.textContent
          ?.replace(/\s+/g, ' ')
          .trim(),
      ),
    ).toContain('Aperture');
    const focused = async () =>
      page.evaluate(() => {
        const host = document.activeElement as HTMLElement | null;
        return (host?.textContent ?? '').replace(/\s+/g, ' ').trim();
      });
    await page.keyboard.press('ArrowRight');
    expect(await focused()).toContain('Prism');
    await page.keyboard.press('ArrowRight');
    expect(await focused()).toContain('Refraction-7');
    await page.keyboard.press('ArrowRight');
    expect(await focused()).toContain('Refraction-7');
    await page.keyboard.press('Home');
    expect(await focused()).toContain('Aperture');
    await page.keyboard.press('End');
    expect(await focused()).toContain('Refraction-7');
    await page.keyboard.press('Tab');
    expect(await page.evaluate(() => document.activeElement?.id)).toBe('after');
  });

  test('Arrow keys flip in right-to-left text', async ({ page }) => {
    await setup(page, `<div dir="rtl">${group}</div>`);
    await page.keyboard.press('Tab');
    const focused = async () =>
      page.evaluate(() =>
        (document.activeElement?.textContent ?? '').replace(/\s+/g, ' ').trim(),
      );
    expect(await focused()).toContain('Aperture');
    await page.keyboard.press('ArrowLeft');
    expect(await focused()).toContain('Prism');
    await page.keyboard.press('ArrowRight');
    expect(await focused()).toContain('Aperture');
  });

  test('the app removes; the group moves focus and announces', async ({
    page,
  }) => {
    await setup(page, group);
    await page.evaluate(() => {
      document
        .getElementById('g')!
        .addEventListener('prism-tag-remove-request', (e) => {
          (e.target as HTMLElement).remove();
        });
    });
    await page.getByRole('button', { name: 'Remove tag: Aperture' }).click();
    await expect(page.getByText('Aperture', { exact: true })).toHaveCount(0);

    await page.waitForFunction(() => {
      const host = document.getElementById('g');
      const status =
        host?.shadowRoot?.querySelector('[part="status"]')?.textContent ?? '';
      return status.startsWith('Removed tag:');
    });
    const r = await page.evaluate(() => {
      const host = document.getElementById('g')!;
      const status =
        host.shadowRoot!.querySelector('[part="status"]')?.textContent ?? '';
      const focus = (document.activeElement?.textContent ?? '')
        .replace(/\s+/g, ' ')
        .trim();
      return { status, focus };
    });
    expect(r.status).toBe('Removed tag: Aperture. 2 tags left.');
    expect(r.focus).toContain('Prism');
  });

  test('removing the last tag focuses the list and announces none left', async ({
    page,
  }) => {
    await setup(
      page,
      `<prism-tag-group id="g" label="Topics">
        <prism-tag dismissible>Aperture</prism-tag>
        <span slot="empty">No topics yet</span>
      </prism-tag-group>`,
    );
    await page.evaluate(() => {
      document
        .getElementById('g')!
        .addEventListener('prism-tag-remove-request', (e) => {
          (e.target as HTMLElement).remove();
        });
    });
    await page.getByRole('button', { name: 'Remove tag: Aperture' }).click();

    await page.waitForFunction(() => {
      const host = document.getElementById('g');
      const status =
        host?.shadowRoot?.querySelector('[part="status"]')?.textContent ?? '';
      return status.startsWith('Removed tag:');
    });
    const r = await page.evaluate(() => {
      const host = document.getElementById('g')!;
      const root = host.shadowRoot!;
      return {
        status: root.querySelector('[part="status"]')?.textContent,
        focus: root.activeElement?.getAttribute('part'),
        empty: root.querySelector('[part="empty"]')?.hasAttribute('hidden'),
        emptyText: host.querySelector('[slot="empty"]')?.textContent,
      };
    });
    expect(r.status).toBe('Removed tag: Aperture. No tags left.');
    expect(r.focus).toBe('list');
    expect(r.empty).toBe(false);
    expect(r.emptyText).toBe('No topics yet');
  });

  test('remove targets are at least 24px and the default gap is 8px', async ({
    page,
  }) => {
    await setup(page, group);
    const r = await page.evaluate(() => {
      const host = document.getElementById('g')!;
      const list = host.shadowRoot!.querySelector('[part="list"]')!;
      const gap = getComputedStyle(list).gap;
      const btn = host
        .querySelector('prism-tag')!
        .shadowRoot!.querySelector('[part="remove"]')!
        .getBoundingClientRect();
      return { gap, w: btn.width, h: btn.height };
    });
    expect(r.gap).toBe('8px');
    expect(r.w).toBeGreaterThanOrEqual(24);
    expect(r.h).toBeGreaterThanOrEqual(24);
  });

  test('tags wrap onto a new row', async ({ page }) => {
    await setup(
      page,
      `<div style="width:8rem">
        <prism-tag-group id="g" label="Bands">
          <prism-tag>Visible</prism-tag>
          <prism-tag>Infrared</prism-tag>
          <prism-tag>Ultraviolet</prism-tag>
          <prism-tag>Polarized</prism-tag>
        </prism-tag-group>
      </div>`,
    );
    const h = await page.locator('#g').evaluate((el) => {
      const list = el.shadowRoot!.querySelector('[part="list"]')!;
      return list.getBoundingClientRect().height;
    });
    expect(h).toBeGreaterThan(32);
  });

  test('hide-label keeps the name for assistive technology', async ({
    page,
  }) => {
    await setup(
      page,
      `<prism-tag-group id="g" label="Spectrum band" hide-label>
        <prism-tag selectable>Visible</prism-tag>
      </prism-tag-group>`,
    );
    const r = await page.locator('#g').evaluate((el) => {
      const label = el.shadowRoot!.querySelector('[part="label"]')!;
      return {
        text: label.textContent,
        clipped: getComputedStyle(label).clipPath !== 'none',
      };
    });
    expect(r.text).toBe('Spectrum band');
    expect(r.clipped).toBe(true);
  });

  test('a missing label is a dev error', async ({ page }) => {
    const errors = await setup(
      page,
      `<prism-tag-group id="g"><prism-tag>Prism</prism-tag></prism-tag-group>`,
    );
    expect(errors.some((e) => e.includes('label'))).toBe(true);
  });

  test('mixing selectable and dismissible tags is a dev error', async ({
    page,
  }) => {
    const errors = await setup(
      page,
      `<prism-tag-group id="g" label="Mixed">
        <prism-tag selectable>Visible</prism-tag>
        <prism-tag dismissible>Aperture</prism-tag>
      </prism-tag-group>`,
    );
    expect(errors.some((e) => e.includes('selectable'))).toBe(true);
  });

  test('meets WCAG A and AA', async ({ page }) => {
    await setup(
      page,
      `<prism-tag-group id="g" label="Topics">
        <prism-tag dismissible>Aperture</prism-tag>
        <prism-tag dismissible>Prism</prism-tag>
      </prism-tag-group>`,
    );
    expect(await axe(page)).toEqual([]);
  });
});
