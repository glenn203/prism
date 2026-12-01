import { expect, test } from '@playwright/test';
import { mount } from '../test/fixture.js';

type EventFlags = {
  bubbles: boolean;
  composed: boolean;
  cancelable: boolean;
};

type EventsModule = {
  emit: (
    host: EventTarget,
    name: string,
    detail?: unknown,
    options?: EventFlags,
  ) => boolean;
  emitInternal: (host: EventTarget, name: string) => boolean;
  PUBLIC_EVENT_OPTIONS: Record<string, EventFlags>;
};

test('every public event bubbles, composes, and uses the documented cancelable flag', async ({
  page,
}) => {
  await mount(page, '<div id="host"></div>');
  const result = await page.evaluate(async () => {
    const specifier = '/src/events.ts';
    const events = (await import(specifier)) as EventsModule;
    const host = document.getElementById('host')!;
    const rows: Array<{
      name: string;
      expected: EventFlags;
      fromHost?: EventFlags;
      fromDocument?: EventFlags;
      reachedDocument: boolean;
    }> = [];
    const flags = (event: Event): EventFlags => ({
      bubbles: event.bubbles,
      composed: event.composed,
      cancelable: event.cancelable,
    });
    for (const name of Object.keys(events.PUBLIC_EVENT_OPTIONS)) {
      const expected = events.PUBLIC_EVENT_OPTIONS[name]!;
      let fromHost: EventFlags | undefined;
      let fromDocument: EventFlags | undefined;
      const onHost = (event: Event) => {
        fromHost = flags(event);
      };
      const onDoc = (event: Event) => {
        fromDocument = flags(event);
      };
      host.addEventListener(name, onHost);
      document.addEventListener(name, onDoc);
      events.emit(host, name, {});
      host.removeEventListener(name, onHost);
      document.removeEventListener(name, onDoc);
      rows.push({
        name,
        expected,
        fromHost,
        fromDocument,
        reachedDocument: Boolean(fromDocument),
      });
    }
    let internalReached = false;
    const onInternal = () => {
      internalReached = true;
    };
    document.addEventListener('prism-option-change', onInternal);
    events.emitInternal(host, 'prism-option-change');
    document.removeEventListener('prism-option-change', onInternal);
    return { rows, internalReached };
  });

  expect(result.rows.length).toBe(16);
  for (const row of result.rows) {
    expect(row.fromHost, row.name).toEqual(row.expected);
    expect(row.fromDocument, row.name).toEqual(row.expected);
    expect(row.reachedDocument, row.name).toBe(true);
  }
  expect(result.internalReached).toBe(false);
});
