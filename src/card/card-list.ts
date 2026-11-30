import { html } from 'lit';
import { property, state } from 'lit/decorators.js';
import { ifDefined } from 'lit/directives/if-defined.js';
import { PrismCardGroup } from './card-group.js';
import type { DropIndicator } from '../internal/reorder.js';
import { devError } from './card-slots.js';
import type { PrismCard } from './card.js';
import { authored } from './light-dom.js';
import { cardListStyles } from './card-list-styles.js';
import {
  CARD_LIST_PAGE_SIZES,
  listStateTemplate,
  pagerTemplate,
  selectionBarTemplate,
  skeletonTemplate,
  type CardListPageSize,
  type ListState,
} from './card-list-chrome.js';
import { CardListReorderController, moveSpecs } from './card-list-reorder.js';

export { moveSpecs };
export { CARD_LIST_PAGE_SIZES, type CardListPageSize };
export const CARD_LIST_MIN_PX = 280;

/**
 * A grid or single-column list of cards, with paging, selection that is kept
 * across pages, and the loading, empty and error states. NAME PROVISIONAL. Section owns these states on a real page; this element
 * gives them a default look and fires events so a Section can take over.
 *
 * ```html
 * <prism-card-list label="Resources" selection="multi" total="120" page="2">
 *   <prism-card type="selectable" kind="collection" value="h-13">…</prism-card>
 * </prism-card-list>
 * ```
 *
 * - **Layout.** Columns follow the list's own width (a container query), not
 *   the screen: under 640px one column, 640 to 1023 two, 1024 to 1279 three,
 *   1280 and up four. Cards stay at least 280px wide, the gap is space-4 (16px)
 *   and cards in a row share a height. `columns="1"` pins one column (Aside,
 *   Drawer, Modal). No masonry.
 * - **Semantics.** An inner wrapper around the cards is the labelled `list` and
 *   each card a `listitem` (the card sets its own role). The host has no role,
 *   so the selected count, pager and status region sit outside the list. Titles stay real headings: give every card
 *   the same `level`, one below the Section heading. With `total` set, each
 *   card gets `aria-posinset` and `aria-setsize` from the data, not from what
 *   is on the page.
 * - **Paging.** Server-side: you swap the children when `prism-card-list-page`
 *   fires. `page-size` is 12, 24 or 48 (default 24). The pager shows even when
 *   there is one page. A `pagination` slot replaces it with a real Pagination
 *   component; `load-more` shows a "Load more" button instead.
 * - **Selection** uses the same cards, `value` ids and controller as
 *   `prism-card-group`, multi only (use a group for a single choice). Ids not
 *   on screen stay selected when the page changes; a visible "N selected" and
 *   "Clear selection" sit above the cards unless `hide-selection-bar` is set
 *   or you fill the `toolbar` slot.
 * - **States** (`state`): `loading` (skeleton cards, list busy, polite
 *   "Loading"), `refreshing` (cards stay, quiet busy line), `empty` (fill the
 *   `empty` slot), `no-matches` ("No matches" and Clear filters), `error`
 *   (what failed and Retry). A single failed card uses `state="error"` on the
 *   card itself.
 *
 * @tag prism-card-list
 * - **Reordering** (`reorderable`): cards get a drag handle first in the header
 *   (`prism-card-handle`). Drag with the pointer (touch: press and hold the
 *   handle); the original dims, a copy follows, a line shows the drop point.
 *   Every card also gets Move items (top, up, down, bottom; start, earlier,
 *   later, end in a grid) in its overflow menu, or in the handle itself when it
 *   has no overflow menu, so nothing needs a drag (WCAG 2.5.7). The list
 *   announces moves in one polite live region and fires `prism-card-reorder`;
 *   call `rollback()` if saving fails. `reorder-group` lets cards cross lists.
 *
 * @slot - The cards, all of one type with the same slots.
 * @slot toolbar - Replaces the selected count and Clear selection.
 * @slot pagination - Replaces the built-in pager.
 * @slot empty - First-use empty state: a short title, one sentence, one button.
 * @csspart grid - The grid of cards.
 * @csspart status - The visually hidden live region.
 * @csspart busy - The quiet busy line while refreshing.
 * @csspart drop-line - The drop indicator (a line between cards).
 * @csspart drop-dot - The dot at the start of the drop line.
 * @fires prism-card-list-page - Pager used. `detail: { page, pageSize }`.
 * @fires prism-card-list-load-more - Load more pressed.
 * @fires prism-card-list-retry - Retry pressed in the error state.
 * @fires prism-card-list-clear-filters - Clear filters pressed in no-matches.
 * @fires prism-card-reorder - A card moved. `detail: { value, card, from, to, fromList, toList }` (1-based positions).
 * @fires prism-card-reorder-failed - `rollback()` put a card back; show a Toast.
 */
export class PrismCardList extends PrismCardGroup {
  static override styles = [PrismCardGroup.styles, ...cardListStyles];

  /** Pins one column ("1") for an Aside, Drawer or Modal. Otherwise automatic. */
  @property({ reflect: true }) columns?: '1';
  /** Current page, starting at 1. Server-side: you swap the children. */
  @property({ type: Number, reflect: true }) page = 1;
  /** Cards per page: 12, 24 or 48. */
  @property({ type: Number, attribute: 'page-size', reflect: true })
  pageSize: number = 24;
  /** Total items across all pages (also sets each card's position and size). */
  @property({ type: Number }) total?: number;
  /** Replaces the pager with a "Load more" button (a feed that grows). */
  @property({ type: Boolean, attribute: 'load-more', reflect: true })
  loadMore = false;
  @property({ reflect: true }) state?: ListState;
  /** The reason for `state="error"`. */
  @property({ attribute: 'state-message' }) stateMessage = '';
  /** How many skeleton cards to show while loading (about eight). */
  @property({ type: Number, attribute: 'skeleton-count' }) skeletonCount = 8;
  /** Hides the built-in "N selected" bar (use your Toolbar instead). */
  @property({ type: Boolean, attribute: 'hide-selection-bar' })
  hideSelectionBar = false;

  /** Cards can be reordered (handle, drag, Move menu). NAME PROVISIONAL. */
  @property({ type: Boolean, reflect: true }) reorderable = false;
  /** Lists with the same group let a card move between them. */
  @property({ attribute: 'reorder-group' }) reorderGroup = '';
  /** @internal */
  @state() line: DropIndicator | null = null;

  #hadCards = false;
  #hasItems = false;
  #lastTotal?: number;
  #resize?: ResizeObserver;
  readonly #reorder = new CardListReorderController(this);

  override connectedCallback(): void {
    super.connectedCallback();
    this.addEventListener('prism-menu-select', this.#reorder.onMenuSelect);
    this.#resize = new ResizeObserver(() => {
      if (this.reorderable) this.#reorder.sync();
    });
    this.#resize.observe(this);
  }
  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.removeEventListener('prism-menu-select', this.#reorder.onMenuSelect);
    this.#resize?.disconnect();
    this.#reorder.detach();
  }

  /** No role on the host: the `list` is the inner wrapper around the cards. */
  protected override hostRole(): string | null {
    return null;
  }

  protected override synced(): void {
    const cards = this.#items;
    // Position and total come from the data, not from what is on the page.
    const offset = this.loadMore
      ? 0
      : (Math.max(1, this.page) - 1) * this.pageSize;
    cards.forEach((card, i) => {
      if (this.total === undefined && this.reorderable) {
        card.setAttribute('aria-setsize', String(cards.length));
        card.setAttribute('aria-posinset', String(i + 1));
      } else if (this.total === undefined) {
        card.removeAttribute('aria-setsize');
        card.removeAttribute('aria-posinset');
      } else {
        card.setAttribute('aria-setsize', String(this.total));
        card.setAttribute('aria-posinset', String(offset + i + 1));
      }
    });
    const levels = new Set(
      cards
        .map((c) =>
          c.querySelector(':scope > prism-card-title')?.getAttribute('level'),
        )
        .filter(Boolean),
    );
    if (levels.size > 1)
      devError(
        this,
        'Cards in a list share one title level (one below the Section heading); found ' +
          [...levels].join(', ') +
          '.',
      );
    this.#reorder.sync();
    if (cards.length > 0 !== this.#hasItems) {
      this.#hasItems = cards.length > 0;
      this.requestUpdate();
    }
    const has = this.cards.length > 0;
    if (has !== this.#hadCards) {
      this.#hadCards = has;
      this.requestUpdate();
    }
  }

  /** The cards, in order (also the reorder items). */
  get cardItems(): PrismCard[] {
    return this.#items;
  }

  get #items(): PrismCard[] {
    return [...this.children].filter(
      (c): c is PrismCard => c.localName === 'prism-card',
    );
  }

  override willUpdate(changed: Map<PropertyKey, unknown>): void {
    super.willUpdate(changed);
    if (changed.has('state')) {
      if (this.state === 'loading') this.message = 'Loading';
      else if (this.state === 'refreshing') this.message = 'Refreshing';
      else if (changed.get('state') !== undefined) this.message = '';
    }
    if (changed.has('total')) {
      if (this.#lastTotal !== undefined && this.total !== undefined)
        this.message = `${this.total} result${this.total === 1 ? '' : 's'}`;
      this.#lastTotal = this.total;
    }
  }

  override updated(changed: Map<PropertyKey, unknown>): void {
    super.updated(changed);
    if (this.selection === 'single')
      devError(
        this,
        'A card list selects many. Use <prism-card-group selection="single"> for a single choice.',
      );
    if (!(CARD_LIST_PAGE_SIZES as readonly number[]).includes(this.pageSize))
      devError(
        this,
        `page-size is ${CARD_LIST_PAGE_SIZES.join(', ')} (default 24), not ${String(this.pageSize)}.`,
      );
    if (this.columns !== undefined && String(this.columns) !== '1')
      devError(this, '`columns` takes "1" only; other widths are automatic.');
    this.setHostBusy(this.state === 'loading' || this.state === 'refreshing');
    if (changed.has('reorderable')) this.#reorder.setupDrag();
    this.synced();
  }

  #emitPage(): void {
    this.dispatchEvent(
      new CustomEvent('prism-card-list-page', {
        bubbles: true,
        composed: true,
        detail: { page: this.page, pageSize: this.pageSize },
      }),
    );
  }

  #emitClearFilters(): void {
    this.dispatchEvent(
      new CustomEvent('prism-card-list-clear-filters', {
        bubbles: true,
        composed: true,
      }),
    );
  }

  #emitRetry(): void {
    this.dispatchEvent(
      new CustomEvent('prism-card-list-retry', {
        bubbles: true,
        composed: true,
      }),
    );
  }

  #emitLoadMore(): void {
    this.dispatchEvent(
      new CustomEvent('prism-card-list-load-more', {
        bubbles: true,
        composed: true,
      }),
    );
  }

  #go(page: number): void {
    this.page = page;
    this.#emitPage();
  }

  #onSize = (event: Event): void => {
    this.pageSize = Number((event.target as HTMLSelectElement).value);
    this.page = 1;
    this.#emitPage();
  };

  /** Clear selection: the button disappears, so focus moves to the count. */
  #onClear = async (): Promise<void> => {
    this.clear();
    await this.updateComplete;
    this.shadowRoot?.querySelector<HTMLElement>('[data-prism-count]')?.focus();
  };

  moveCardTo(
    card: PrismCard,
    target: PrismCardList,
    index?: number,
  ): Promise<void> {
    return this.#reorder.moveCardTo(card, target, index);
  }

  rollback(): void {
    this.#reorder.rollback();
  }

  /** Visually hidden polite live region; clears first so a repeat is heard. */
  announce(text: string): void {
    this.message = '';
    void this.updateComplete.then(() => {
      this.message = text;
    });
  }

  #onChromeSlot = (): void => {
    this.requestUpdate();
  };

  override render() {
    const state = this.state;
    const whole =
      state === 'empty' || state === 'no-matches' || state === 'error';
    const listed =
      state !== 'loading' && !(this.reorderable && !this.#hasItems);
    const chrome = listStateTemplate(
      state,
      this.stateMessage,
      this.#emitClearFilters,
      this.#emitRetry,
    );
    const showBar =
      !this.hideSelectionBar && (this.#hadCards || this.count > 0);
    return html`<div part="toolbar">
        <slot name="toolbar" @slotchange=${this.#onChromeSlot}
          >${
            showBar && !authored(this, 'toolbar')
              ? selectionBarTemplate(this.count, () => {
                  void this.#onClear();
                })
              : null
          }</slot
        >
      </div>
      <div
        part="busy"
        aria-hidden="true"
        ?hidden=${state !== 'refreshing'}
      ></div>
      ${
        whole
          ? html`<div part="state">
              <slot name="state" @slotchange=${this.#onChromeSlot}
                >${authored(this, 'state') ? null : chrome.state}</slot
              ><slot name="empty" @slotchange=${this.#onChromeSlot}
                >${authored(this, 'empty') ? null : chrome.empty}</slot
              >
            </div>`
          : html`<div
              part="grid"
              role=${ifDefined(listed ? 'list' : undefined)}
              aria-label=${ifDefined(listed ? this.label || undefined : undefined)}
            >
              ${
                state === 'loading'
                  ? html`<slot name="skeleton" @slotchange=${this.#onChromeSlot}
                      >${
                        authored(this, 'skeleton')
                          ? null
                          : skeletonTemplate(this.skeletonCount)
                      }</slot
                    >`
                  : html`<slot></slot>`
              }
            </div>`
      }
      <div part="pager">
        <slot name="pagination" @slotchange=${this.#onChromeSlot}
          >${
            authored(this, 'pagination')
              ? null
              : pagerTemplate(
                  this.loadMore,
                  this.total,
                  this.page,
                  this.pageSize,
                  this.#emitLoadMore,
                  (p) => this.#go(p),
                  (p) => this.#go(p),
                  this.#onSize,
                )
          }</slot
        >
      </div>
      ${this.#renderLine()}
      <output part="status">${this.message}</output>`;
  }

  #renderLine() {
    const info = this.line;
    if (!info) return html`<div part="drop-line" hidden></div>`;
    const host = this.getBoundingClientRect();
    const style = info.vertical
      ? `left:${String(info.x - host.left)}px;top:${String(info.y - host.top)}px;block-size:${String(info.length)}px`
      : `left:${String(info.x - host.left)}px;top:${String(info.y - host.top)}px;inline-size:${String(info.length)}px`;
    return html`<div
      part="drop-line"
      ?data-prism-vertical=${info.vertical}
      style=${style}
    >
      <span part="drop-dot"></span>
    </div>`;
  }
}
