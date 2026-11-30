import { LitElement, html } from 'lit';

import { property, state } from 'lit/decorators.js';
import { CARD_DEPTH, pressScale } from '../internal/press-scale.js';
import { toggleState } from '../internal/states.js';
import type { PrismCardTitle } from './card-title.js';
import type { PrismCardSelect } from './card-select.js';
import { devError, type CardCapabilities } from './card-slots.js';
import { cardStyles } from './card-styles.js';
import { authored } from './light-dom.js';
import { CardSlotsController } from './card-slots-controller.js';
import { CollapseController } from './collapse-controller.js';
import { TimeRangeController } from './time-range-controller.js';
import { cardStateTemplate, cardStatusText } from './card-state.js';
import {
  CARD_NARROW_PX,
  CARD_TYPES,
  COLLAPSIBLE_MAX_DEPTH,
  TIME_RANGE_ATTR,
  type CardType,
} from './card-constants.js';

export {
  CARD_NARROW_PX,
  COLLAPSIBLE_MAX_DEPTH,
  TIME_RANGE_ATTR,
  type CardType,
};

/**
 * One self-contained item with its own surface.
 *
 * @tag prism-card
 * @slot header - CardTitle (required), CardDescription, icon or avatar, Tag or Badge, CardActions.
 * @slot content - Free content. Unslotted children land here too.
 * @slot footer - CardMeta at the start, CardActions at the end.
 * @csspart base - The card surface (padding, border, fill).
 * @csspart header - Header row.
 * @csspart content - Content area; grows so footers align across a row.
 * @csspart footer - Footer row.
 * @cssstate narrow - The card is 280px wide or less.
 * @cssstate has-header - The header slot has content.
 * @cssstate has-footer - The footer slot has content.
 * @cssstate collapsed - A collapsible card that is closed.
 * @cssstate range-overridden - A widget with its own time range.
 * @cssstate grabbable - The card body can start a reorder drag.
 * @cssstate dragging - The card is the current reorder drag source.
 * @cssstate flash - The card just landed after a move.
 * @fires prism-card-open-change - A collapsible card opened or closed. `detail: { open }`.
 * @fires prism-card-range - A widget's effective time range changed. `detail: { range, overridden }`.
 * @fires prism-card-retry - Retry was pressed in the error state.
 * @fires prism-card-change-range - Change range was pressed in a widget's empty state.
 */
export class PrismCard extends LitElement {
  static override shadowRootOptions: ShadowRootInit = {
    ...LitElement.shadowRootOptions,
    slotAssignment: 'manual',
  };

  static override styles = cardStyles;

  /**
   * Surface type. `default` is bordered. `borderless` is a flat fill with no
   * border or shadow (replaces Panel); it is never clickable or selectable.
   * `clickable` makes the whole card one link or button through the stretched
   * title. `selectable` needs `kind`. Widget and collapsible arrive later.
   * Interactive types take the stronger edge so it meets 3:1.
   */
  @property({ reflect: true }) type: CardType = 'default';

  /** Collapsible only: open (content shown). Default closed. */
  @property({ type: Boolean, reflect: true }) open = false;

  /**
   * Collapsible only: remembers open or closed for the session under this key
   * (sessionStorage). A page may also put the state in the URL from the
   * `prism-card-open-change` event.
   */
  @property({ attribute: 'storage-key' }) storageKey?: string;

  /**
   * Widget (and any card in a list): `loading` shows a skeleton, `error` says
   * what failed with a Retry, `empty` says "No data for this range" and offers
   * "Change range" on a widget. Only the content is replaced.
   */
  @property({ reflect: true }) state?: 'loading' | 'error' | 'empty';

  /** The reason for `state="error"` (what failed and why). */
  @property({ attribute: 'state-message' }) stateMessage = '';

  /** Widget only: this widget's own time range. Overrides the page's. */
  @property() range = '';

  /**
   * Selectable cards only. `choice` (plan picker, option grid) toggles when you
   * click anywhere on it and has no other controls. `collection` (a resource in a
   * list you bulk-act on) toggles only through its control, and its title stays
   * a link or button.
   */
  @property({ reflect: true }) kind?: 'choice' | 'collection';

  /** The item's id, used for selection (kept across pages). */
  @property() value = '';

  /**
   * Selected. In a `prism-card-group` the group owns this; set the group's
   * `selected` instead. Initial `selected` attributes are read once.
   */
  @property({ type: Boolean, reflect: true }) selected = false;

  /**
   * Disabled clickable or selectable card. The reason must be written in the
   * CardDescription (not hidden in a tooltip); a dev error says so if missing.
   */
  @property({ type: Boolean, reflect: true }) disabled = false;

  /**
   * Elevation treatment: a shadow from the predefined elevation level, plus a
   * transparent border (kept visible in forced-colors mode). Ignored on
   * borderless cards.
   */
  @property({ type: Boolean, reflect: true }) raised = false;

  /**
   * A standalone task card: its footer may hold one primary button. Without
   * it the footer takes ghost and secondary only.
   */
  @property({ type: Boolean, reflect: true }) standalone = false;

  /**
   * A reorderable card (set by `prism-card-list[reorderable]`): its header takes
   * a drag handle first. Not `draggable`: that is a native attribute with
   * its own meaning.
   */
  @property({ type: Boolean, reflect: true }) reorderable = false;

  /** @internal */
  @state() hasHeader = false;
  /** @internal */
  @state() hasFooter = false;
  @state() private nested = false;

  /** @internal */
  @state() pageRange = '';

  readonly #internals = this.attachInternals();
  readonly #slots = new CardSlotsController(this, this.#internals);
  readonly #collapse = new CollapseController(this);
  readonly #timeRange = new TimeRangeController(this);
  #resize?: ResizeObserver;

  /**
   * @internal Reorder visuals, driven by the parent list. Custom states, not
   * host attributes.
   */
  setReorderState(name: 'grabbable' | 'dragging' | 'flash', on: boolean): void {
    toggleState(this.#internals, name, on);
  }

  get capabilities(): CardCapabilities {
    return {
      standalone: this.standalone,
      selectable: this.type === 'selectable',
      draggable: this.reorderable,
      widget: this.type === 'widget',
    };
  }

  get #title(): (PrismCardTitle & HTMLElement) | null {
    return this.querySelector(':scope > prism-card-title[slot="header"]');
  }
  get #select(): (PrismCardSelect & HTMLElement) | null {
    return this.querySelector(':scope > prism-card-select[slot="header"]');
  }
  /** The title text (the card's name). */
  get titleText(): string {
    return this.#title?.textContent?.replace(/\s+/g, ' ').trim() ?? '';
  }

  /**
   * Position of this card in a list, from the data (not the page).
   *
   * @internal
   */
  setListPosition(pos?: number, size?: number): void {
    this.#internals.ariaPosInSet = pos != null ? String(pos) : null;
    this.#internals.ariaSetSize = size != null ? String(size) : null;
  }

  /** @internal */
  listPosition(): { pos?: number; size?: number } {
    const pos = this.#internals.ariaPosInSet;
    const size = this.#internals.ariaSetSize;
    return {
      pos: pos != null && pos !== '' ? Number(pos) : undefined,
      size: size != null && size !== '' ? Number(size) : undefined,
    };
  }
  /** The description text, if any. */
  get descriptionText(): string {
    return (
      this.querySelector(':scope > prism-card-description[slot="header"]')
        ?.textContent?.replace(/\s+/g, ' ')
        .trim() ?? ''
    );
  }

  /** The time range this widget shows: its own, else the page's. */
  get effectiveRange(): string {
    return this.range || this.pageRange;
  }
  /** True when the widget overrides the page range. */
  get rangeOverridden(): boolean {
    return this.type === 'widget' && !!this.range;
  }

  constructor() {
    super();
    pressScale(this, {
      target: () =>
        this.shadowRoot?.querySelector<HTMLElement>('[part="base"]'),
      depth: () => CARD_DEPTH,
      enabled: () =>
        !this.disabled &&
        (this.type === 'clickable' ||
          (this.type === 'selectable' && this.kind === 'choice')),
      accept: (e) =>
        e instanceof KeyboardEvent
          ? [this.#title, this.#select].some(
              (n) => n && e.composedPath().includes(n),
            )
          : !this.nested,
      rim: false,
      mark: true,
    });
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.#slots.schedule();
    this.#resize = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const w = entry.borderBoxSize[0]?.inlineSize ?? this.offsetWidth;
      toggleState(this.#internals, 'narrow', w > 0 && w <= CARD_NARROW_PX);
    });
    this.#resize.observe(this);
    this.addEventListener('pointerover', this.#onPointerOver);
    this.addEventListener('pointerleave', this.#onPointerLeave);
    this.addEventListener('focusin', this.#onFocusIn);
    this.addEventListener('focusout', this.#onFocusOut);
    this.addEventListener('click', this.#onClick);
    this.addEventListener('prism-card-toggle', this.#onToggle);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#resize?.disconnect();
    this.removeEventListener('pointerover', this.#onPointerOver);
    this.removeEventListener('pointerleave', this.#onPointerLeave);
    this.removeEventListener('focusin', this.#onFocusIn);
    this.removeEventListener('focusout', this.#onFocusOut);
    this.removeEventListener('click', this.#onClick);
    this.removeEventListener('prism-card-toggle', this.#onToggle);
  }

  override willUpdate(changed: Map<PropertyKey, unknown>): void {
    if (changed.has('type') || changed.has('raised')) {
      if (this.raised && this.type === 'borderless')
        devError(
          this,
          'A borderless card never has a shadow; `raised` is ignored.',
        );
      if (!(CARD_TYPES as readonly string[]).includes(this.type))
        devError(
          this,
          `Unknown type "${String(this.type)}". Available now: ${CARD_TYPES.join(', ')}.`,
        );
    }
    toggleState(
      this.#internals,
      'selected',
      this.selected && this.type === 'selectable',
    );
    toggleState(this.#internals, 'disabled', this.disabled);
    toggleState(
      this.#internals,
      'collapsed',
      this.type === 'collapsible' && !this.open,
    );
    toggleState(this.#internals, 'range-overridden', this.rangeOverridden);
    this.#internals.ariaBusy = this.state === 'loading' ? 'true' : null;
    this.#internals.ariaDisabled = this.disabled ? 'true' : null;
  }

  override updated(changed: Map<PropertyKey, unknown>): void {
    this.#slots.updated(changed);
    this.#collapse.updated(changed);
    this.#timeRange.updated(changed);
  }

  /** Rule 3: the tint shows on the card surface, not over a nested control. */
  #onPointerOver = (event: PointerEvent): void => {
    const path = event.composedPath();
    const title = this.#title;
    const select = this.#select;
    const choice = this.type === 'selectable' && this.kind === 'choice';
    // The title is the card's own action; a choice card's control is the card.
    if (
      (title && path.includes(title)) ||
      (choice && select && path.includes(select))
    ) {
      this.nested = false;
      return;
    }
    this.nested = path.some(
      (n) =>
        n instanceof Element &&
        n !== this &&
        n.matches(
          'a[href], button, input, select, textarea, prism-button, prism-icon-button, prism-menu, prism-card-select, [role="button"]',
        ),
    );
  };
  #onPointerLeave = (): void => {
    this.nested = false;
  };

  /** Rule 4: the title (or a choice card's control) rings the whole card. */
  #onFocusIn = (event: FocusEvent): void => {
    const target = event.composedPath()[0];
    if (!(target instanceof Element)) return;
    let visible = false;
    try {
      visible = target.matches(':focus-visible');
    } catch {
      visible = true;
    }
    const title = this.#title;
    const inTitle = !!title && event.composedPath().includes(title);
    const choiceControl =
      this.type === 'selectable' &&
      this.kind === 'choice' &&
      event.composedPath().includes(this.#select as EventTarget);
    toggleState(
      this.#internals,
      'focus-ring',
      visible && (inTitle || choiceControl),
    );
  };
  #onFocusOut = (): void => toggleState(this.#internals, 'focus-ring', false);

  /** A choice card toggles when you click anywhere on it. */
  #onClick = (event: MouseEvent): void => {
    if (
      this.type !== 'selectable' ||
      this.kind !== 'choice' ||
      this.disabled ||
      event.defaultPrevented
    )
      return;
    const select = this.#select;
    if (!select || event.composedPath().includes(select)) return; // the control handles itself
    select.dispatchEvent(
      new CustomEvent('prism-card-toggle', {
        bubbles: true,
        composed: true,
        detail: { checked: !this.selected },
      }),
    );
  };

  /** The control changed. Standalone cards flip; a group takes over. */
  #onToggle = (event: Event): void => {
    const detail = (event as CustomEvent<{ checked: boolean }>).detail;
    this.dispatchEvent(
      new CustomEvent('prism-card-change', {
        bubbles: true,
        composed: true,
        detail: { value: this.value, selected: detail.checked, card: this },
      }),
    );
    // Without a group nothing else will update us.
    if (!this.closest('prism-card-group, prism-card-list'))
      this.selected = detail.checked;
  };

  #emitRetry = (): void => {
    this.dispatchEvent(
      new CustomEvent('prism-card-retry', {
        bubbles: true,
        composed: true,
      }),
    );
  };

  #emitChangeRange = (): void => {
    this.dispatchEvent(
      new CustomEvent('prism-card-change-range', {
        bubbles: true,
        composed: true,
      }),
    );
  };

  override render() {
    return html`<div part="base" ?data-prism-nested=${this.nested}>
      <div part="header" ?hidden=${!this.hasHeader}>
        <slot name="header"></slot>
        <div part="range" ?hidden=${!this.rangeOverridden}>
          <span part="range-text">${this.range}</span>
          ${
            this.rangeOverridden && !authored(this, 'range-flag')
              ? html`<prism-tag size="sm" emphasis="low">Overridden</prism-tag>`
              : null
          }
          <slot name="range-flag"></slot>
        </div>
      </div>
      <div part="content" ?hidden=${this.type === 'collapsible' && !this.open}>
        ${
          this.state
            ? html`<slot name="state"
                >${cardStateTemplate(
                  this.state,
                  this.stateMessage,
                  this.type === 'widget',
                  this.#emitRetry,
                  this.#emitChangeRange,
                )}</slot
              >`
            : html`<slot name="content"></slot><slot></slot>`
        }
      </div>
      <div part="footer" ?hidden=${!this.hasFooter}>
        <slot name="footer"></slot>
      </div>
      ${
        this.type === 'widget' || this.state
          ? html`<output part="status"
              >${cardStatusText(
                this.state,
                this.stateMessage,
                this.type === 'widget',
              )}</output
            >`
          : null
      }
    </div>`;
  }
}
