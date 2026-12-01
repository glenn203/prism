import { expect, test, type Locator, type Page } from '@playwright/test';
import { mount } from '../../test/fixture.js';

const INTENTS = [
  'neutral',
  'accent',
  'info',
  'success',
  'warning',
  'danger',
] as const;
const BUTTON_VARIANTS = ['solid', 'soft', 'outline', 'ghost'] as const;
const TAG_VARIANTS = ['solid', 'soft', 'ghost'] as const;

const ROLES = {
  neutral: {
    lowBg: 'neutral-surface',
    lowFg: 'text',
    highBg: 'neutral',
    highFg: 'on-solid',
  },
  accent: {
    lowBg: 'accent-surface',
    lowFg: 'accent-text',
    highBg: 'accent',
    highFg: 'on-accent',
  },
  info: {
    lowBg: 'info-surface',
    lowFg: 'info-text',
    highBg: 'info',
    highFg: 'on-solid',
  },
  success: {
    lowBg: 'success-surface',
    lowFg: 'success-text',
    highBg: 'success',
    highFg: 'on-solid',
  },
  warning: {
    lowBg: 'warning-surface',
    lowFg: 'warning-text',
    highBg: 'warning',
    highFg: 'on-solid',
  },
  danger: {
    lowBg: 'danger-surface',
    lowFg: 'danger-text',
    highBg: 'danger',
    highFg: 'on-solid',
  },
} as const;

const css = (h: Locator, prop: string) =>
  h.evaluate(
    (el, p) =>
      getComputedStyle(
        el.shadowRoot!.querySelector('[part=base]')!,
      ).getPropertyValue(p),
    prop,
  );

const probe = (page: Page, expr: string, prop = 'background-color') =>
  page.evaluate(
    ([e, p]) => {
      const d = document.createElement('div');
      d.style.setProperty(p, e);
      document.body.append(d);
      const v = getComputedStyle(d).getPropertyValue(p);
      d.remove();
      return v;
    },
    [expr, prop] as [string, string],
  );

/** Compare colours after compositing over white, so oklch vs oklab matches. */
const rgba = (page: Page, color: string) =>
  page.evaluate((c) => {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 1;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, 1, 1);
    ctx.fillStyle = c;
    ctx.fillRect(0, 0, 1, 1);
    return [...ctx.getImageData(0, 0, 1, 1).data];
  }, color);

const sameColor = async (page: Page, a: string, b: string) => {
  expect(await rgba(page, a)).toEqual(await rgba(page, b));
};

const lumOf = (channels: number[]) => {
  const toLin = (n = 0) => {
    const v = n / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  return (
    0.2126 * toLin(channels[0]) +
    0.7152 * toLin(channels[1]) +
    0.0722 * toLin(channels[2])
  );
};

async function setup(page: Page) {
  const buttons = BUTTON_VARIANTS.flatMap((variant) =>
    INTENTS.map(
      (intent) =>
        `<prism-button id="b-${variant}-${intent}" variant="${variant}" intent="${intent}">${variant} ${intent}</prism-button>`,
    ),
  );
  const icons = BUTTON_VARIANTS.flatMap((variant) =>
    INTENTS.map(
      (intent) =>
        `<prism-icon-button id="i-${variant}-${intent}" variant="${variant}" intent="${intent}" label="${variant} ${intent}"></prism-icon-button>`,
    ),
  );
  const tags = TAG_VARIANTS.flatMap((variant) =>
    INTENTS.map(
      (intent) =>
        `<prism-tag id="t-${variant}-${intent}" variant="${variant}" intent="${intent}">${variant} ${intent}</prism-tag>`,
    ),
  );
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await mount(
    page,
    `${buttons.join('')}
     ${icons.join('')}
     ${tags.join('')}
     <prism-button id="b-default">default</prism-button>
     <prism-icon-button id="i-default" label="default"></prism-icon-button>
     <prism-tag id="t-default">default</prism-tag>`,
  );
  await page.addStyleTag({ path: 'src/tokens/tokens.css' });
  await page.addStyleTag({ path: 'src/theme/theme.css' });
  await page.addStyleTag({
    content:
      '*, *::before, *::after, ::part(base) { transition: none !important; animation: none !important; }',
  });
}

test('Button, Icon button and Tag paint the full variant × intent matrix from one palette', async ({
  page,
}) => {
  await setup(page);
  await expect(page.locator('#b-default')).toHaveAttribute('variant', 'solid');
  await expect(page.locator('#b-default')).toHaveAttribute('intent', 'accent');
  await expect(page.locator('#i-default')).toHaveAttribute('variant', 'ghost');
  await expect(page.locator('#i-default')).toHaveAttribute('intent', 'neutral');

  const transparent = await probe(page, 'transparent');
  const accentFill = await probe(page, 'var(--prism-color-accent)');
  const dangerFill = await probe(page, 'var(--prism-color-danger)');
  const defaultIconColor = await css(page.locator('#i-default'), 'color');

  await sameColor(
    page,
    await css(page.locator('#b-default'), '--_bg'),
    await css(page.locator('#b-solid-accent'), '--_bg'),
  );
  await sameColor(
    page,
    await css(page.locator('#i-default'), 'background-color'),
    await css(page.locator('#i-ghost-neutral'), 'background-color'),
  );
  await sameColor(
    page,
    defaultIconColor,
    await css(page.locator('#i-ghost-neutral'), 'color'),
  );

  for (const intent of INTENTS) {
    const roles = ROLES[intent];
    const lowBg = await probe(page, `var(--prism-color-${roles.lowBg})`);
    const lowFg = await probe(
      page,
      `var(--prism-color-${roles.lowFg})`,
      'color',
    );
    const highBg = await probe(page, `var(--prism-color-${roles.highBg})`);
    const highFg = await probe(
      page,
      `var(--prism-color-${roles.highFg})`,
      'color',
    );
    const highBorder = await probe(
      page,
      `var(--prism-color-${roles.highBg})`,
      'border-top-color',
    );

    for (const [prefix, variants] of [
      ['b', BUTTON_VARIANTS],
      ['i', BUTTON_VARIANTS],
      ['t', TAG_VARIANTS],
    ] as const) {
      for (const variant of variants) {
        const el = page.locator(`#${prefix}-${variant}-${intent}`);
        const bg = await css(el, '--_bg');
        const color = await css(el, 'color');
        if (variant === 'solid') {
          await sameColor(page, bg, highBg);
          await sameColor(page, color, highFg);
        } else if (variant === 'soft') {
          await sameColor(page, bg, lowBg);
          await sameColor(page, color, lowFg);
          expect(await rgba(page, bg)).not.toEqual(
            await rgba(page, accentFill),
          );
          expect(await rgba(page, bg)).not.toEqual(await rgba(page, highBg));
          expect(lumOf(await rgba(page, bg))).toBeGreaterThan(
            lumOf(await rgba(page, highBg)),
          );
        } else if (variant === 'outline') {
          await sameColor(page, bg, transparent);
          await sameColor(page, color, lowFg);
          await sameColor(page, await css(el, 'border-top-color'), highBorder);
        } else {
          await sameColor(page, bg, transparent);
          if (prefix === 'i' && intent === 'neutral') {
            await sameColor(page, color, defaultIconColor);
          } else {
            await sameColor(page, color, lowFg);
          }
          await sameColor(
            page,
            await css(el, 'border-top-color'),
            await probe(page, 'transparent', 'border-top-color'),
          );
        }
      }
    }

    if (intent === 'danger') {
      await sameColor(
        page,
        await css(page.locator('#b-solid-danger'), '--_bg'),
        dangerFill,
      );
      await sameColor(
        page,
        await css(page.locator('#i-solid-danger'), '--_bg'),
        dangerFill,
      );
    }
  }
});
