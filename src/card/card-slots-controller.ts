/** @internal */
import type { ReactiveController, ReactiveControllerHost } from 'lit';
import type { PrismCardTitle } from './card-title.js';
import type { PrismCardSelect } from './card-select.js';
import type { PrismCardHandle } from './card-handle.js';
import {
  applyViolations,
  assignSlot,
  devError,
  isViolationHidden,
  validateFooter,
  validateHeader,
  type CardCapabilities,
} from './card-slots.js';
import { COLLAPSIBLE_MAX_DEPTH, type CardType } from './card-constants.js';
import { toggleState } from '../internal/states.js';

const CHILD_ATTRS = ['slot', 'variant', 'level', 'href', 'action', 'label'];

export interface CardSlotsHost extends ReactiveControllerHost, HTMLElement {
  type: CardType;
  kind?: 'choice' | 'collection';
  disabled: boolean;
  selected: boolean;
  open: boolean;
  range: string;
  reorderable: boolean;
  hasHeader: boolean;
  hasFooter: boolean;
  titleText: string;
  descriptionText: string;
  capabilities: CardCapabilities;
}

/** Slot validation, host name/role, and child wiring. */
export class CardSlotsController implements ReactiveController {
  readonly #host: CardSlotsHost;
  readonly #internals: ElementInternals;
  #childObserver?: MutationObserver;
  #scheduled = false;

  constructor(host: CardSlotsHost, internals: ElementInternals) {
    this.#host = host;
    this.#internals = internals;
    host.addController(this);
  }

  hostConnected(): void {
    this.#watchChildren();
    this.schedule();
  }

  hostDisconnected(): void {
    this.#childObserver?.disconnect();
    this.#childObserver = undefined;
  }

  hostUpdated(): void {
    if (this.#host.shadowRoot) this.#validate();
  }

  updated(changed: Map<PropertyKey, unknown>): void {
    if (
      changed.has('standalone') ||
      changed.has('type') ||
      changed.has('kind') ||
      changed.has('disabled') ||
      changed.has('selected') ||
      changed.has('open') ||
      changed.has('reorderable')
    )
      this.schedule();
  }

  schedule = (): void => {
    if (this.#scheduled) return;
    this.#scheduled = true;
    queueMicrotask(() => {
      this.#scheduled = false;
      this.#validate();
    });
  };

  /** Attribute (and title text) changes on direct children only. */
  #watchChildren(): void {
    this.#childObserver?.disconnect();
    this.#childObserver = new MutationObserver((records) => {
      if (
        records.some((r) => r.type === 'childList' && r.target === this.#host)
      )
        this.#watchChildren();
      this.schedule();
    });
    this.#childObserver.observe(this.#host, { childList: true });
    for (const child of this.#host.children) {
      this.#childObserver.observe(child, {
        attributes: true,
        attributeFilter: CHILD_ATTRS,
        ...(child.localName === 'prism-card-title' ||
        child.localName === 'prism-card-description'
          ? { childList: true, characterData: true, subtree: true }
          : {}),
      });
    }
  }

  #slotted(name: string): Element[] {
    return [...this.#host.children].filter(
      (c) => c.getAttribute('slot') === name,
    );
  }

  get #title(): (PrismCardTitle & HTMLElement) | null {
    return this.#host.querySelector(':scope > prism-card-title[slot="header"]');
  }

  get #select(): (PrismCardSelect & HTMLElement) | null {
    return this.#host.querySelector(
      ':scope > prism-card-select[slot="header"]',
    );
  }

  #validate(): void {
    const host = this.#host;
    const header = this.#slotted('header');
    const footer = this.#slotted('footer');
    host.hasHeader = header.length > 0;
    host.hasFooter = footer.length > 0;
    toggleState(this.#internals, 'has-header', host.hasHeader);
    toggleState(this.#internals, 'has-footer', host.hasFooter);
    const headerViolations = host.hasHeader
      ? validateHeader(header, host.capabilities, host)
      : [];
    applyViolations(header, headerViolations);
    applyViolations(footer, validateFooter(footer));
    this.#assignSlots(header, footer);
    for (const el of [...header, ...footer])
      (el as Partial<{ revalidate(): void }>).revalidate?.();
    this.#syncName(header);
    this.#syncRole();
    this.#syncInteraction();
  }

  #assignSlots(header: Element[], footer: Element[]): void {
    const root = this.#host.shadowRoot;
    const visible = (els: Element[]) =>
      els.filter((el) => !isViolationHidden(el));
    assignSlot(root, 'header', visible(header));
    assignSlot(root, 'footer', visible(footer));
    assignSlot(root, 'range-flag', this.#slotted('range-flag'));
    assignSlot(root, 'state', this.#slotted('state'));
    assignSlot(root, 'content', this.#slotted('content'));
    assignSlot(
      root,
      '',
      [...this.#host.children].filter((c) => !c.hasAttribute('slot')),
    );
  }

  #syncName(header: Element[]): void {
    const title = header.find((e) => e.localName === 'prism-card-title');
    const name = title?.textContent?.replace(/\s+/g, ' ').trim() ?? '';
    this.#internals.ariaLabel = name || null;
  }

  #syncRole(): void {
    const parent = this.#host.parentElement;
    if (parent?.localName === 'li') this.#internals.role = null;
    else if (
      parent?.localName === 'prism-card-list' &&
      !this.#host.hasAttribute('slot')
    )
      this.#internals.role = 'listitem';
    else this.#internals.role = 'group';
  }

  #syncInteraction(): void {
    const host = this.#host;
    const title = this.#title;
    const select = this.#select;
    const clickable = host.type === 'clickable';
    const selectable = host.type === 'selectable';
    if (title) {
      title.stretch = clickable;
      title.flat = host.type === 'borderless';
      title.disabled = host.disabled;
      title.requestUpdate();
      if (
        clickable &&
        !title.hasAttribute('href') &&
        !title.hasAttribute('action')
      )
        devError(
          host,
          'A clickable card needs a link or button: give its CardTitle `href` (goes somewhere) or `action` (does something).',
        );
    }
    const handle = host.querySelector<PrismCardHandle>(
      ':scope > prism-card-handle[slot="header"]',
    );
    if (handle) {
      handle.label = host.titleText ? `Reorder ${host.titleText}` : 'Reorder';
      handle.hint = handle.menu
        ? ''
        : 'Drag to reorder. To move it with the keyboard, use the card menu.';
    }
    if (title) {
      const collapsible = host.type === 'collapsible';
      title.expandable = collapsible;
      title.expanded = collapsible && host.open;
      title.controls = collapsible
        ? [...host.children].filter(
            (c) =>
              (!c.hasAttribute('slot') ||
                c.getAttribute('slot') === 'content') &&
              !c.hasAttribute('data-prism-generated'),
          )
        : [];
      title.requestUpdate();
    }
    if (host.type === 'collapsible') {
      let depth = 1;
      for (
        let p = host.parentElement?.closest('prism-card[type="collapsible"]');
        p;
        p = p.parentElement?.closest('prism-card[type="collapsible"]')
      )
        depth++;
      if (depth > COLLAPSIBLE_MAX_DEPTH)
        devError(
          host,
          'Do not nest collapsible cards more than two levels. Use an Accordion for a set of foldable items.',
        );
    }
    if (host.type === 'widget') {
      if (
        !host.range &&
        host.querySelector(':scope > [slot="header"] prism-time-range-input')
      )
        devError(
          host,
          'A widget shows a TimeRangeInput only when it overrides the page range: set `range` too.',
        );
    }
    if (host.disabled && !host.descriptionText && (clickable || selectable))
      devError(
        host,
        'A disabled card says why in its text: add a CardDescription with the reason.',
      );
    if (selectable) {
      if (host.kind !== 'choice' && host.kind !== 'collection')
        devError(
          host,
          'A selectable card needs `kind="choice"` or `kind="collection"`.',
        );
      if (!select)
        devError(
          host,
          'A selectable card needs a visible prism-card-select in the header (never only on hover).',
        );
      if (
        host.kind === 'choice' &&
        host.querySelector(
          ':scope a[href], :scope button, :scope prism-button, :scope prism-icon-button, :scope prism-menu',
        )
      )
        devError(
          host,
          'A choice card toggles as a whole and has no other controls. Use a collection card for a card with actions.',
        );
    }
    if (select) {
      select.choice = host.kind === 'choice';
      select.checked = host.selected;
      select.disabled = host.disabled;
      select.syncText();
    }
    const name = host.titleText.toLowerCase();
    if (name)
      for (const c of host.querySelectorAll(
        ':scope > prism-card-actions > prism-icon-button, :scope > prism-card-actions > prism-menu',
      )) {
        const label = (c.getAttribute('label') ?? '').toLowerCase();
        if (label && !label.includes(name))
          devError(
            c,
            `A control inside a card names its card: label "${c.getAttribute('label') ?? ''}" should include "${host.titleText}" (for example "More options for ${host.titleText}").`,
          );
      }
  }
}
