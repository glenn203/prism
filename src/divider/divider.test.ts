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

async function lineMetrics(page: Page, sel: string) {
  return page.locator(sel).evaluate((el) => {
    const lines = [...el.shadowRoot!.querySelectorAll('.line')];
    const cs = getComputedStyle(el);
    return {
      labelled: el.matches(':state(labelled)'),
      hostBlock: cs.blockSize,
      hostDisplay: cs.display,
      bg: cs.backgroundColor,
      lines: lines.map((line) => {
        const box = line.getBoundingClientRect();
        const display = getComputedStyle(line).display;
        return { w: box.width, h: box.height, display };
      }),
    };
  });
}

test.describe('prism-divider', () => {
  test('decorative by default: no separator in the accessibility tree', async ({
    page,
  }) => {
    const errors = await setup(page, '<prism-divider id="d"></prism-divider>');
    expect(errors).toEqual([]);
    await expect(page.getByRole('separator')).toHaveCount(0);
    const hidden = await page.locator('#d').evaluate((el) => ({
      role: el.role,
      ariaHidden: el.ariaHidden,
    }));
    expect(hidden).toEqual({ role: 'none', ariaHidden: 'true' });
  });

  test('semantic is a horizontal separator', async ({ page }) => {
    await setup(page, '<prism-divider id="d" semantic></prism-divider>');
    await expect(page.getByRole('separator')).toHaveCount(1);
    await expect(page.locator('#d')).toHaveRole('separator');
    expect(await page.locator('#d').evaluate((el) => el.ariaOrientation)).toBe(
      'horizontal',
    );
  });

  test('semantic vertical sets aria-orientation=vertical', async ({ page }) => {
    await setup(
      page,
      '<div style="display:flex;min-block-size:64px"><prism-divider id="d" semantic orientation="vertical"></prism-divider></div>',
    );
    await expect(page.locator('#d')).toHaveRole('separator');
    expect(await page.locator('#d').evaluate((el) => el.ariaOrientation)).toBe(
      'vertical',
    );
  });

  test('the rule uses the border token; vertical stretches in a row', async ({
    page,
  }) => {
    await setup(
      page,
      `<div id="row" style="display:flex;align-items:stretch;min-block-size:64px">
         <prism-divider id="h"></prism-divider>
         <prism-divider id="v" orientation="vertical"></prism-divider>
       </div>`,
    );
    const { h, v, border } = await page.evaluate(() => {
      const host = document.querySelector('#h')!;
      const vert = document.querySelector('#v')!;
      const cs = getComputedStyle(host);
      const vs = getComputedStyle(vert);
      return {
        border: getComputedStyle(document.documentElement).getPropertyValue(
          '--prism-border-width',
        ),
        h: {
          w: host.getBoundingClientRect().width,
          h: cs.blockSize,
          bg: cs.backgroundColor,
        },
        v: {
          w: vs.inlineSize,
          h: vert.getBoundingClientRect().height,
          bg: vs.backgroundColor,
        },
      };
    });
    expect(h.h).toBe(border.trim());
    expect(v.w).toBe(border.trim());
    expect(v.h).toBeGreaterThanOrEqual(64);
    expect(h.bg).not.toBe('rgba(0, 0, 0, 0)');
    expect(v.bg).toBe(h.bg);
  });

  test('forced-colors uses CanvasText', async ({ page }) => {
    await page.emulateMedia({ forcedColors: 'active' });
    await setup(page, '<prism-divider id="d"></prism-divider>');
    const bg = await page
      .locator('#d')
      .evaluate((el) => getComputedStyle(el).backgroundColor);
    expect(bg).not.toBe('rgba(0, 0, 0, 0)');
    expect(bg === 'canvastext' || /rgb/i.test(bg)).toBe(true);
  });

  test('an empty slot stays a single line; filling it splits the rule', async ({
    page,
  }) => {
    await setup(
      page,
      '<prism-divider id="d"></prism-divider><prism-divider id="ws">   </prism-divider>',
    );
    const border = await page.evaluate(() =>
      getComputedStyle(document.documentElement)
        .getPropertyValue('--prism-border-width')
        .trim(),
    );
    const empty = await lineMetrics(page, '#d');
    const whitespace = await lineMetrics(page, '#ws');
    expect(empty.labelled).toBe(false);
    expect(whitespace.labelled).toBe(false);
    expect(empty.hostBlock).toBe(border);
    expect(empty.hostDisplay).toBe('block');
    expect(empty.lines.every((line) => line.display === 'none')).toBe(true);
    expect(empty.bg).not.toBe('rgba(0, 0, 0, 0)');

    await page.locator('#d').evaluate((el) => {
      el.textContent = 'Or';
    });
    await page.evaluate(
      () => new Promise((r) => requestAnimationFrame(() => setTimeout(r, 60))),
    );
    const filled = await lineMetrics(page, '#d');
    expect(filled.labelled).toBe(true);
    expect(filled.hostDisplay).toBe('flex');
    expect(filled.lines).toHaveLength(2);
    expect(filled.lines.every((line) => line.display === 'block')).toBe(true);
    expect(filled.lines.every((line) => line.w > 0)).toBe(true);
    expect(
      filled.bg === 'rgba(0, 0, 0, 0)' || filled.bg === 'transparent',
    ).toBe(true);

    await page.locator('#d').evaluate((el) => {
      el.textContent = '';
    });
    await page.evaluate(
      () => new Promise((r) => requestAnimationFrame(() => setTimeout(r, 60))),
    );
    const cleared = await lineMetrics(page, '#d');
    expect(cleared.labelled).toBe(false);
    expect(cleared.hostBlock).toBe(border);
    expect(cleared.hostDisplay).toBe('block');
  });

  test('label-position start, center, and end size the side lines', async ({
    page,
  }) => {
    await setup(
      page,
      `<div style="inline-size:400px">
         <prism-divider id="c">Or</prism-divider>
         <prism-divider id="s" label-position="start">Near</prism-divider>
         <prism-divider id="e" label-position="end">Far</prism-divider>
       </div>`,
    );
    const stub = await page.evaluate(() =>
      getComputedStyle(document.documentElement)
        .getPropertyValue('--prism-space-8')
        .trim(),
    );
    const stubPx = await page.evaluate((value) => {
      const probe = document.createElement('div');
      probe.style.inlineSize = value;
      document.body.append(probe);
      const w = probe.getBoundingClientRect().width;
      probe.remove();
      return w;
    }, stub);

    const center = await lineMetrics(page, '#c');
    const start = await lineMetrics(page, '#s');
    const end = await lineMetrics(page, '#e');
    expect(center.labelled && start.labelled && end.labelled).toBe(true);
    expect(Math.abs(center.lines[0]!.w - center.lines[1]!.w)).toBeLessThan(2);
    expect(start.lines[0]!.w).toBeCloseTo(stubPx, 0);
    expect(start.lines[1]!.w).toBeGreaterThan(start.lines[0]!.w + 40);
    expect(end.lines[1]!.w).toBeCloseTo(stubPx, 0);
    expect(end.lines[0]!.w).toBeGreaterThan(end.lines[1]!.w + 40);
  });

  test('semantic labelled exposes a named horizontal separator', async ({
    page,
  }) => {
    await setup(
      page,
      '<prism-divider id="d" semantic>Midpoint</prism-divider>',
    );
    await expect(page.getByRole('separator', { name: 'Midpoint' })).toHaveCount(
      1,
    );
    await expect(page.locator('#d')).toHaveRole('separator');
    await expect(page.locator('#d')).toHaveAccessibleName('Midpoint');
    const attrs = await page.locator('#d').evaluate((el) => ({
      ariaHidden: el.ariaHidden,
      ariaOrientation: el.ariaOrientation,
      labelled: el.matches(':state(labelled)'),
    }));
    expect(attrs).toEqual({
      ariaHidden: null,
      ariaOrientation: 'horizontal',
      labelled: true,
    });
  });

  test('decorative labelled text is readable and the host is not hidden', async ({
    page,
  }) => {
    await setup(page, '<prism-divider id="d">Or</prism-divider>');
    await expect(page.getByRole('separator')).toHaveCount(0);
    await expect(page.getByText('Or', { exact: true })).toBeVisible();
    const attrs = await page.locator('#d').evaluate((el) => ({
      role: el.role,
      ariaHidden: el.ariaHidden,
      ariaLabel: el.ariaLabel,
    }));
    expect(attrs).toEqual({ role: 'none', ariaHidden: null, ariaLabel: null });
  });

  test('a vertical labelled divider ignores the slot and warns in dev', async ({
    page,
  }) => {
    const errors = await setup(
      page,
      '<div style="display:flex;min-block-size:64px"><prism-divider id="d" orientation="vertical">Or</prism-divider></div>',
    );
    expect(
      errors.some((msg) =>
        /labels are supported only when orientation is horizontal/i.test(msg),
      ),
    ).toBe(true);
    const metrics = await lineMetrics(page, '#d');
    expect(metrics.labelled).toBe(false);
    expect(metrics.lines.every((line) => line.display === 'none')).toBe(true);
    const slotDisplay = await page
      .locator('#d')
      .evaluate(
        (el) => getComputedStyle(el.shadowRoot!.querySelector('slot')!).display,
      );
    expect(slotDisplay).toBe('none');
  });
});

axeInThemes(
  'divider',
  `<p>Above</p>
   <prism-divider></prism-divider>
   <p>Below</p>
   <prism-divider semantic></prism-divider>
   <prism-divider>Or</prism-divider>
   <prism-divider semantic>Midpoint</prism-divider>
   <prism-divider label-position="start">Near</prism-divider>
   <prism-divider label-position="end">Far</prism-divider>
   <div style="display:flex;align-items:stretch;min-block-size:48px">
     <span>Left</span>
     <prism-divider orientation="vertical" semantic></prism-divider>
     <span>Right</span>
   </div>`,
  setup,
);
