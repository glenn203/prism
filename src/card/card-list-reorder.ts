/** @internal */
import type { ReactiveController, ReactiveControllerHost } from 'lit';
import { html } from 'lit';
import { devError } from './card-slots.js';
import { renderLight } from './light-dom.js';
import type { PrismCard } from './card.js';
import type { PrismCardHandle } from './card-handle.js';
import { reorderMessages } from './card-announcer.js';
import { iconGrip } from '../internal/icons.js';
import { emit } from '../events.js';
import {
  ReorderDrag,
  REORDER_COPY_MAX_PX,
  type DropIndicator,
  type DropPoint,
  type ReorderTarget,
} from '../internal/reorder.js';

type MoveDir = 'top' | 'up' | 'down' | 'bottom';
interface MoveSpec {
  dir: MoveDir;
  text: string;
  name: string;
  disabled: boolean;
}
/** Controls that make a card "have other controls" (so it drags by handle only). */
const OTHER_CONTROLS =
  'a[href], button, input, select, textarea, prism-button, prism-icon-button, prism-menu, prism-card-select, prism-card-title[href], prism-card-title[action]';

/** The Move menu items. A grid reads start/end. */
export function moveSpecs(
  grid: boolean,
  title: string,
  index: number,
  count: number,
): MoveSpec[] {
  const first = index <= 0;
  const last = index >= count - 1;
  const words: [MoveDir, string, boolean][] = grid
    ? [
        ['top', 'Move to start', first],
        ['up', 'Move earlier', first],
        ['down', 'Move later', last],
        ['bottom', 'Move to end', last],
      ]
    : [
        ['top', 'Move to top', first],
        ['up', 'Move up', first],
        ['down', 'Move down', last],
        ['bottom', 'Move to bottom', last],
      ];
  // The visible text stays the start of the name (WCAG 2.5.3); the card follows.
  return words.map(([dir, text, disabled]) => ({
    dir,
    text,
    name: `${text}, ${title}`,
    disabled,
  }));
}

export interface CardListReorderHost
  extends HTMLElement, ReactiveControllerHost {
  reorderable: boolean;
  reorderGroup: string;
  total?: number;
  loadMore: boolean;
  page: number;
  pageSize: number;
  label: string;
  line: DropIndicator | null;
  cardItems: PrismCard[];
  announce(text: string): void;
  updateComplete: Promise<boolean>;
  requestUpdate(): void;
}

const controllers = new WeakMap<
  CardListReorderHost,
  CardListReorderController
>();

export function listReorder(
  list: CardListReorderHost,
): CardListReorderController | undefined {
  return controllers.get(list);
}

export class CardListReorderController implements ReactiveController {
  readonly #host: CardListReorderHost;
  #drag?: ReorderDrag;
  #history?: { card: PrismCard; source: CardListReorderHost; index: number };

  constructor(host: CardListReorderHost) {
    this.#host = host;
    controllers.set(host, this);
    host.addController(this);
  }

  hostDisconnected(): void {
    this.#drag?.detach();
    this.#drag = undefined;
  }

  detach(): void {
    this.#drag?.detach();
    this.#drag = undefined;
  }

  get offset(): number {
    return this.#host.total !== undefined && !this.#host.loadMore
      ? (Math.max(1, this.#host.page) - 1) * this.#host.pageSize
      : 0;
  }
  /** 1-based position of the card at in-page index `i`, from the data. */
  position(i: number): number {
    return this.offset + i + 1;
  }
  get count(): number {
    return this.#host.total ?? this.#host.cardItems.length;
  }

  #isGrid(cards: PrismCard[]): boolean {
    const first = cards[0];
    return (
      !!first &&
      cards.some((c) => Math.abs(c.offsetLeft - first.offsetLeft) > 2)
    );
  }

  #hasOtherControls(card: PrismCard): boolean {
    return [...card.querySelectorAll(OTHER_CONTROLS)].some(
      (el) => !el.closest('prism-card-handle'),
    );
  }

  /** Handles, Move items and the drag-anywhere flag, kept in step with the cards. */
  sync(): void {
    const cards = this.#host.cardItems;
    const grid = this.#isGrid(cards);
    cards.forEach((card, i) => {
      if (card.reorderable !== this.#host.reorderable)
        card.reorderable = this.#host.reorderable;
      card.setReorderState(
        'grabbable',
        this.#host.reorderable && !this.#hasOtherControls(card),
      );
      const handle = card.querySelector<PrismCardHandle>(
        ':scope > prism-card-handle',
      );
      const own = card.querySelector<HTMLElement>(
        ':scope > prism-card-actions > prism-menu',
      );
      const title = card.titleText;
      const specs = this.#host.reorderable
        ? moveSpecs(grid, title, i, cards.length)
        : [];
      if (this.#host.reorderable && !handle)
        devError(
          card,
          'A reorderable card needs a <prism-card-handle slot="header"> first in its header.',
        );
      if (own) {
        // The card's overflow menu carries the Move items; the handle is a
        // plain drag button. Never both.
        if (handle && handle.menu) handle.menu = false;
        if (handle) renderLight(handle, '', null);
        this.#syncMoveItems(own, specs);
      } else if (handle) {
        // No overflow menu: the handle is the menu button.
        if (handle.menu !== this.#host.reorderable)
          handle.menu = this.#host.reorderable;
        renderLight(
          handle,
          '',
          this.#host.reorderable
            ? html`<prism-menu size="sm" label=${`Reorder ${title}`}>
                <span slot="trigger">${iconGrip()}</span>
                ${specs.map(
                  (s) =>
                    html`<prism-menu-item
                      data-prism-move=${s.dir}
                      aria-label=${s.name}
                      ?disabled=${s.disabled}
                      >${s.text}</prism-menu-item
                    >`,
                )}
              </prism-menu>`
            : null,
        );
      }
    });
  }

  /** Adds, updates or removes the Move items of an author's menu in place. */
  #syncMoveItems(menu: HTMLElement, specs: MoveSpec[]): void {
    const have = [
      ...menu.querySelectorAll<HTMLElement & { disabled: boolean }>(
        ':scope > prism-menu-item[data-prism-move]',
      ),
    ];
    specs.forEach((spec, k) => {
      let item = have[k];
      if (!item) {
        item = document.createElement('prism-menu-item');
        // eslint-disable-next-line no-restricted-syntax -- A-6: Move items are added to the author's menu in light DOM.
        menu.append(item);
      }
      if (item.dataset['prismMove'] !== spec.dir)
        item.dataset['prismMove'] = spec.dir;
      if (item.textContent !== spec.text) item.textContent = spec.text;
      if (item.getAttribute('aria-label') !== spec.name)
        item.setAttribute('aria-label', spec.name);
      if (item.disabled !== spec.disabled) item.disabled = spec.disabled;
    });
    for (const extra of have.slice(specs.length)) extra.remove();
  }

  setupDrag(): void {
    this.#drag?.detach();
    this.#drag = undefined;
    if (!this.#host.reorderable) return;
    this.#drag = new ReorderDrag(this.#host, {
      grab: (path) => this.#grab(path),
      targets: () => this.#dropTargets(),
      makeCopy: (item) => this.#makeCopy(item as PrismCard),
      indicator: (info) => this.#showLine(info),
      start: (item) => this.#onDragStart(item as PrismCard),
      drop: (item, to) => this.#onDrop(item as PrismCard, to),
    });
    this.#drag.attach();
  }

  /** From the handle, or from anywhere on a card with no other controls. */
  #grab(path: EventTarget[]): PrismCard | null {
    const card = path.find(
      (n): n is PrismCard =>
        n instanceof HTMLElement &&
        n.localName === 'prism-card' &&
        n.parentElement === this.#host,
    );
    if (!card) return null;
    const handle = card.querySelector(':scope > prism-card-handle');
    if (handle && path.includes(handle)) return card;
    if (this.#hasOtherControls(card)) return null;
    // A press on a control of the card (it has none) or its text starts a drag.
    return card;
  }

  #dropTargets(): ReorderTarget[] {
    const lists = [this.#host];
    if (this.#host.reorderGroup)
      for (const l of document.querySelectorAll<CardListReorderHost>(
        'prism-card-list[reorderable]',
      ))
        if (l !== this.#host && l.reorderGroup === this.#host.reorderGroup)
          lists.push(l);
    return lists.map((list) => ({ list, items: list.cardItems }));
  }

  /** The simplified copy: at most three pieces of information, about 280px. */
  #makeCopy(card: PrismCard): HTMLElement {
    const copy = document.createElement('div');
    copy.setAttribute('data-prism-drag-copy', '');
    copy.setAttribute('aria-hidden', 'true');
    const r = card.getBoundingClientRect();
    copy.style.width = `${String(Math.min(r.width, REORDER_COPY_MAX_PX))}px`;
    const pieces = [
      card.titleText,
      card.descriptionText,
      card
        .querySelector(':scope > prism-card-meta[slot="footer"]')
        ?.textContent?.replace(/\s+/g, ' ')
        .trim() ?? '',
    ].filter(Boolean);
    pieces.forEach((text, i) => {
      const line = document.createElement('div');
      line.setAttribute(
        'data-prism-drag-copy-line',
        i === 0 ? 'title' : 'text',
      );
      line.textContent = text;
      // eslint-disable-next-line no-restricted-syntax -- A-6: the drag copy is assembled in light DOM before it is attached to the page.
      copy.append(line);
    });
    return copy;
  }

  #showLine(info: DropIndicator | null): void {
    for (const l of document.querySelectorAll<CardListReorderHost>(
      'prism-card-list[reorderable]',
    ))
      listReorder(l)?.setLine(info && info.list === l ? info : null);
    this.setLine(info && info.list === this.#host ? info : null);
  }
  setLine(info: DropIndicator | null): void {
    this.#host.line = info;
  }

  #onDragStart(card: PrismCard): void {
    card.setReorderState('dragging', true);
    // The dimmed original is a placeholder while its copy moves: inactive.
    card.inert = true;
    // Close any open menu or tooltip when the drag starts.
    for (const m of document.querySelectorAll<HTMLElement & { open: boolean }>(
      'prism-menu[open]',
    ))
      m.open = false;
    const i = this.#host.cardItems.indexOf(card);
    this.#host.announce(
      reorderMessages.pickedUp(card.titleText, this.position(i), this.count),
    );
  }

  #onDrop(card: PrismCard, to: DropPoint | null): void {
    card.setReorderState('dragging', false);
    card.inert = false;
    const target = to?.list as CardListReorderHost | undefined;
    if (!to || !target) {
      this.announceStay(card);
      this.focusHandle(card);
      return;
    }
    void this.applyMove(card, target, to.index, 'handle');
  }

  announceStay(card: PrismCard): void {
    const i = this.#host.cardItems.indexOf(card);
    this.#host.announce(
      reorderMessages.canceled(card.titleText, this.position(i), this.count),
    );
  }

  /** Visually hidden polite live region; clears first so a repeat is heard. */
  /** Moves `card` so it ends at `index` among `target`'s other cards. */
  async applyMove(
    card: PrismCard,
    target: CardListReorderHost,
    index: number,
    via: 'handle' | 'menu',
  ): Promise<void> {
    const source =
      (card.parentElement as CardListReorderHost | null) ?? this.#host;
    const sourceCtl = listReorder(source) ?? this;
    const targetCtl = listReorder(target) ?? this;
    const from = source.cardItems.indexOf(card);
    const fromPos = sourceCtl.position(from);
    if (target === source && index === from) {
      this.announceStay(card);
      if (via === 'handle') this.focusHandle(card);
      return;
    }
    const others = target.cardItems.filter((c) => c !== card);
    const before = others[index];
    if (before)
      // eslint-disable-next-line no-restricted-syntax -- A-6: reordering moves the author's cards in the list's light DOM.
      before.before(card);
    else if (others.length)
      // eslint-disable-next-line no-restricted-syntax -- A-6: reordering moves the author's cards in the list's light DOM.
      (others[others.length - 1] as PrismCard).after(card);
    else
      // eslint-disable-next-line no-restricted-syntax -- A-6: reordering moves the author's cards in the list's light DOM.
      target.prepend(card);
    this.#history = undefined;
    targetCtl.#history = { card, source, index: from };
    await Promise.all([card.updateComplete, target.updateComplete]);
    targetCtl.sync();
    const now = target.cardItems.indexOf(card);
    const pos = targetCtl.position(now);
    const total = targetCtl.count;
    target.announce(
      target === source
        ? reorderMessages.moved(card.titleText, fromPos, pos, total)
        : reorderMessages.betweenLists(
            card.titleText,
            source.label || 'the list',
            target.label || 'the list',
            pos,
            total,
          ),
    );
    emit(target, 'prism-card-list-reorder', {
      value: card.value,
      card,
      from: fromPos,
      to: pos,
      fromList: source,
      toList: target,
    });
    targetCtl.flash(card);
    if (via === 'handle') targetCtl.focusHandle(card);
  }

  /**
   * Moves `card` into `target` (another list of the same `reorder-group`, or
   * this one) at `index` among the target's other cards, or to the end. Meant
   * for an app's own menu items such as "Move to row 2". It says what a drag
   * says (the card, both list labels and the new position), fires
   * `prism-card-list-reorder` and flashes the card. Focus goes back to the control
   * the person used, the card's menu button, so they can press it again.
   */
  async moveCardTo(
    card: PrismCard,
    target: CardListReorderHost,
    index?: number,
  ): Promise<void> {
    const at = index ?? target.cardItems.filter((c) => c !== card).length;
    await this.applyMove(card, target, at, 'menu');
    await new Promise<void>((r) => requestAnimationFrame(() => r()));
    const menu =
      card.querySelector<HTMLElement>(
        ':scope > prism-card-actions > prism-menu',
      ) ??
      card.querySelector<HTMLElement>(':scope > prism-card-handle prism-menu');
    menu?.shadowRoot?.querySelector<HTMLElement>('[part="trigger"]')?.focus();
  }

  /** Flash the moved card once, unless reduced motion is on. */
  flash(card: PrismCard): void {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    card.setReorderState('flash', false);
    void card.offsetWidth;
    card.setReorderState('flash', true);
    const clear = (): void => card.setReorderState('flash', false);
    card.addEventListener('animationend', clear, { once: true });
    setTimeout(clear, 1200);
  }

  /** Focus stays on the control that was used (the handle after a drag). */
  focusHandle(card: PrismCard): void {
    const handle = card.querySelector<PrismCardHandle>(
      ':scope > prism-card-handle',
    );
    handle?.focusControl();
  }

  readonly onMenuSelect = (event: Event): void => {
    const { item } = (event as CustomEvent<{ item: HTMLElement }>).detail;
    const dir = item.dataset['prismMove'] as MoveDir | undefined;
    if (!dir) return;
    const card = item.closest<PrismCard>('prism-card');
    if (!card || card.parentElement !== this.#host) return;
    const menu = event.target as HTMLElement;
    const cards = this.#host.cardItems;
    const i = cards.indexOf(card);
    const j =
      dir === 'top'
        ? 0
        : dir === 'bottom'
          ? cards.length - 1
          : dir === 'up'
            ? Math.max(0, i - 1)
            : Math.min(cards.length - 1, i + 1);
    void this.applyMove(card, this.#host, j, 'menu').then(() => {
      // After a move, focus returns to the control you used, so you can press
      // it again (the menu button of this card).
      requestAnimationFrame(() =>
        menu.shadowRoot
          ?.querySelector<HTMLElement>('[part="trigger"]')
          ?.focus(),
      );
    });
  };

  /**
   * Saving the new order failed: put the card back and say so. Fires
   * `prism-card-list-reorder-revert`. Undoes the latest move of this list.
   */
  rollback(): void {
    const h = this.#history;
    if (!h) return;
    this.#history = undefined;
    const { card, source, index } = h;
    const others = source.cardItems.filter((c) => c !== card);
    const before = others[index];
    if (before)
      // eslint-disable-next-line no-restricted-syntax -- A-6: reordering moves the author's cards in the list's light DOM.
      before.before(card);
    else if (others.length)
      // eslint-disable-next-line no-restricted-syntax -- A-6: reordering moves the author's cards in the list's light DOM.
      (others[others.length - 1] as PrismCard).after(card);
    else
      // eslint-disable-next-line no-restricted-syntax -- A-6: reordering moves the author's cards in the list's light DOM.
      source.prepend(card);
    void card.updateComplete.then(() => {
      const sourceCtl = listReorder(source) ?? this;
      sourceCtl.sync();
      const pos = sourceCtl.position(source.cardItems.indexOf(card));
      source.announce(
        reorderMessages.saveFailed(card.titleText, pos, sourceCtl.count),
      );
      emit(source, 'prism-card-list-reorder-revert', {
        value: card.value,
        card,
      });
    });
  }
}
