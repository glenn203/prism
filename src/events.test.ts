import { expect, test, type Page } from '@playwright/test';
import { mount } from '../test/fixture.js';
import { menuItem } from '../test/ax.js';

type EventFlags = {
  bubbles: boolean;
  composed: boolean;
  cancelable: boolean;
};

type EventsModule = {
  emitInternal: (host: EventTarget, name: string) => boolean;
  PUBLIC_EVENT_OPTIONS: Record<string, EventFlags>;
};

type ReorderList = HTMLElement & {
  moveCardTo: (
    card: HTMLElement,
    target: HTMLElement,
    index: number,
  ) => Promise<void> | void;
  rollback: () => void;
};

const MARKUP = `
  <prism-menu id="menu" label="Event test menu">
    <prism-menu-item value="alpha">Event pick</prism-menu-item>
  </prism-menu>
  <prism-otp-input id="otp" label="Code"></prism-otp-input>
  <prism-search-input id="search" label="Search"></prism-search-input>
  <prism-tag id="rm" dismissible>Aperture</prism-tag>
  <prism-tag id="sel" selectable>Beta</prism-tag>
  <prism-tag id="tr" trigger>Gamma</prism-tag>
  <prism-card id="col" type="collapsible" style="inline-size:360px">
    <prism-card-title slot="header" level="3">Advanced settings</prism-card-title>
    <p>Optional detail.</p>
  </prism-card>
  <prism-card id="selc" type="selectable" kind="choice" value="one" style="inline-size:360px">
    <prism-card-select slot="header"></prism-card-select>
    <prism-card-title slot="header" level="3">Standalone</prism-card-title>
  </prism-card>
  <prism-card-group id="g">
    <prism-card type="selectable" kind="choice" value="a" style="inline-size:360px">
      <prism-card-select slot="header"></prism-card-select>
      <prism-card-title slot="header" level="3">Group A</prism-card-title>
    </prism-card>
  </prism-card-group>
  <prism-card-list id="paged" label="Paged" total="40" page-size="12" style="width:640px">
    <prism-card type="selectable" kind="collection" value="c1">
      <prism-card-select slot="header"></prism-card-select>
      <prism-card-title slot="header" level="3">Resource one</prism-card-title>
    </prism-card>
  </prism-card-list>
  <prism-card-list id="lm" label="More" load-more total="100" style="width:640px">
    <prism-card value="m1"><prism-card-title slot="header" level="3">More one</prism-card-title></prism-card>
  </prism-card-list>
  <prism-card-list id="err" label="Err" state="error" state-message="The catalogue is down."></prism-card-list>
  <prism-card-list id="nm" label="None" state="no-matches"></prism-card-list>
  <prism-card-list id="re" label="Order" reorderable style="width:640px">
    <prism-card value="alpha"><prism-card-title slot="header" level="3">Alpha</prism-card-title></prism-card>
    <prism-card value="bravo"><prism-card-title slot="header" level="3">Bravo</prism-card-title></prism-card>
  </prism-card-list>
`;

const recorded = (page: Page) =>
  page.evaluate(() => {
    const w = window as unknown as { ev: Record<string, EventFlags> };
    return w.ev;
  });

test('every public event bubbles, composes, and uses the documented cancelable flag', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1300, height: 900 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await mount(page, MARKUP);
  await page.addStyleTag({ path: 'src/tokens/tokens.css' });
  await page.addStyleTag({ path: 'src/theme/theme.css' });
  const expected = await page.evaluate(async () => {
    const specifier = '/src/events.ts';
    const events = (await import(specifier)) as EventsModule;
    const w = window as unknown as { ev: Record<string, EventFlags> };
    w.ev = {};
    const flags = (event: Event): EventFlags => ({
      bubbles: event.bubbles,
      composed: event.composed,
      cancelable: event.cancelable,
    });
    for (const name of Object.keys(events.PUBLIC_EVENT_OPTIONS)) {
      document.addEventListener(name, (event) => {
        w.ev[name] = flags(event);
        if (event.cancelable) event.preventDefault();
      });
    }
    return events.PUBLIC_EVENT_OPTIONS;
  });

  await page.getByRole('button', { name: 'Event test menu' }).click();
  await menuItem(page, 'Event pick', { exact: true }).click();

  await page.getByRole('textbox', { name: 'Code' }).focus();
  await page.keyboard.type('123456');

  await page.getByRole('searchbox', { name: 'Search' }).fill('query');
  await page.keyboard.press('Enter');

  await page.getByRole('button', { name: 'Remove tag: Aperture' }).click();
  await page.getByRole('button', { name: 'Beta' }).click();
  await page.getByRole('button', { name: 'Gamma' }).click();

  await page.getByRole('button', { name: 'Advanced settings' }).click();
  await page.locator('#selc').click();
  await page.locator('#g prism-card[value="a"]').click();
  await page.getByRole('checkbox', { name: 'Resource one' }).check();

  await page.locator('#paged').getByRole('button', { name: 'Next' }).click();
  await page.getByRole('button', { name: 'Load more' }).click();
  await page.getByRole('button', { name: 'Retry' }).click();
  await page.getByRole('button', { name: 'Clear filters' }).click();

  await page.evaluate(async () => {
    const list = document.getElementById('re') as ReorderList;
    const card = list.querySelector('prism-card[value="alpha"]') as HTMLElement;
    await list.moveCardTo(card, list, 1);
  });
  await page.evaluate(() => {
    (document.getElementById('re') as ReorderList).rollback();
  });

  const got = await recorded(page);
  const names = Object.keys(expected);
  expect(names).toHaveLength(16);
  for (const name of names) {
    expect(got[name], name).toEqual(expected[name]);
  }

  const internalReached = await page.evaluate(async () => {
    const specifier = '/src/events.ts';
    const events = (await import(specifier)) as EventsModule;
    let reached = false;
    const onInternal = () => {
      reached = true;
    };
    document.addEventListener('prism-option-change', onInternal);
    events.emitInternal(
      document.getElementById('search')!,
      'prism-option-change',
    );
    document.removeEventListener('prism-option-change', onInternal);
    return reached;
  });
  expect(internalReached).toBe(false);
});
