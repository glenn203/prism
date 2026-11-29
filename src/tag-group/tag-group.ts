import { LitElement, css, html, nothing } from 'lit';
import { property } from 'lit/decorators.js';
import { textRole } from '../internal/control-styles.js';
import { uniqueId } from '../internal/ids.js';
import { rovingStep } from '../internal/roving-focus.js';
import { tagMessages } from '../internal/tag-messages.js';
import { visuallyHidden } from '../internal/visually-hidden.js';
import type { PrismTag } from '../tag/tag.js';

const isFocusable = (tag: PrismTag): boolean =>
  !tag.disabled && (tag.dismissible || tag.selectable || tag.trigger);

/**
 * A labelled list of Tags. It adds list semantics, one tab stop with arrow-key
 * movement, focus that never gets lost after a removal, and a polite status
 * message when a tag is removed. Each Tag still owns its look, state and
 * events. The group does not own selection and does not remove tags itself:
 * the app removes; the group then moves focus and announces.
 *
 * The list wraps. There is no row cap in this version. A future `max-rows`
 * limit will show a "+N" button that fires `prism-tag-group-overflow` with
 * the hidden count; the app will choose what happens next.
 *
 * @tag prism-tag-group
 * @slot - The `prism-tag` children.
 * @slot empty - Shown when there are no tags. No default text.
 * @csspart label - The group's label.
 * @csspart list - The tag list.
 * @csspart item - One list item.
 * @csspart empty - Wrapper around the empty slot.
 * @csspart status - The live status region.
 * @cssstate empty - There are no tags.
 */
export class PrismTagGroup extends LitElement {
  static override styles = [
    visuallyHidden,
    css`
      :host {
        display: block;
      }
      :host([hidden]) {
        display: none;
      }
      [part='label'] {
        display: block;
        ${textRole('label')}
      }
      [part='list'] {
        display: flex;
        flex-wrap: wrap;
        gap: var(--prism-tag-group-gap, 0.5rem);
        margin: 0;
        padding: 0;
        list-style: none;
      }
      [part='item'] {
        min-inline-size: 0;
        max-inline-size: 100%;
      }
      [part='empty'][hidden] {
        display: none;
      }
    `,
  ];

  /** The group's accessible name, and its visible label. */
  @property() label = '';
  /** Hides the label visually, keeps it for screen readers. */
  @property({ type: Boolean, reflect: true, attribute: 'hide-label' })
  hideLabel = false;

  readonly #id = uniqueId('prism-tag-group');
  readonly #authorSlots = new Map<PrismTag, string | null>();
  #tags: PrismTag[] = [];
  #stop: PrismTag | null = null;
  #pending: { tag: PrismTag; text: string; index: number } | null = null;
  #released: { tag: PrismTag; text: string; index: number } | null = null;
  #internals = this.attachInternals();

  override connectedCallback(): void {
    super.connectedCallback();
    this.addEventListener('keydown', this.#onKeydown);
    this.addEventListener('prism-tag-remove', this.#onTagRemove);
    this.addEventListener('focusin', this.#onFocusIn);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.removeEventListener('keydown', this.#onKeydown);
    this.removeEventListener('prism-tag-remove', this.#onTagRemove);
    this.removeEventListener('focusin', this.#onFocusIn);
  }

  #state(name: string, on: boolean): void {
    try {
      if (on) this.#internals.states.add(name);
      else this.#internals.states.delete(name);
    } catch {
      /* :state() unsupported */
    }
  }

  #adopt(): void {
    const tags = [
      ...this.querySelectorAll<PrismTag>(':scope > prism-tag'),
    ].filter((tag) => tag.slot !== 'empty');
    for (const tag of tags) {
      if (!this.#authorSlots.has(tag))
        this.#authorSlots.set(tag, tag.getAttribute('slot'));
      const i = tags.indexOf(tag);
      const name = `${this.#id}-tag-${String(i)}`;
      if (tag.slot !== name) tag.slot = name;
    }
    for (const tag of [...this.#authorSlots.keys()]) {
      if (tags.includes(tag)) continue;
      const own = this.#authorSlots.get(tag);
      if (own === null || own === undefined) tag.removeAttribute('slot');
      else tag.setAttribute('slot', own);
      this.#authorSlots.delete(tag);
    }
    const removed = this.#pending && !tags.includes(this.#pending.tag);
    this.#released = removed ? this.#pending : null;
    if (removed) this.#pending = null;
    this.#tags = tags;
    this.#state('empty', tags.length === 0);
    this.#syncTabbable();
  }

  get #focusable(): PrismTag[] {
    return this.#tags.filter(isFocusable);
  }

  #syncTabbable(): void {
    const focusable = this.#focusable;
    if (!focusable.length) {
      this.#stop = null;
      return;
    }
    const stop =
      this.#stop && focusable.includes(this.#stop) ? this.#stop : focusable[0];
    if (!stop) {
      this.#stop = null;
      return;
    }
    this.#stop = stop;
    for (const tag of focusable) tag.tabbable = tag === stop;
  }

  #activate(tag: PrismTag): void {
    this.#stop = tag;
    this.#syncTabbable();
    void tag.updateComplete.then(() => tag.focus());
  }

  #focusAfter(index: number): void {
    const focusable = this.#focusable;
    if (!focusable.length) {
      this.renderRoot.querySelector<HTMLElement>('[part="list"]')?.focus();
      return;
    }
    const remaining = this.#tags;
    const at = remaining[index];
    const candidate =
      at && isFocusable(at)
        ? at
        : (remaining.slice(0, index).reverse().find(isFocusable) ??
          focusable[0]);
    if (candidate) this.#activate(candidate);
  }

  #announce(message: string): void {
    const el =
      this.renderRoot.querySelector<HTMLOutputElement>('[part="status"]');
    if (!el) return;
    el.textContent = '';
    requestAnimationFrame(() => {
      el.textContent = message;
    });
  }

  #onSlot = (): void => {
    this.requestUpdate();
  };

  #onTagRemove = (event: Event): void => {
    const tag = event.target;
    if (!(tag instanceof HTMLElement) || tag.localName !== 'prism-tag') return;
    const item = tag as PrismTag;
    if (!this.#tags.includes(item)) return;
    this.#pending = {
      tag: item,
      text: (item.textContent ?? '').replace(/\s+/g, ' ').trim(),
      index: this.#tags.indexOf(item),
    };
  };

  #onFocusIn = (event: FocusEvent): void => {
    const path = event.composedPath();
    const tag = this.#focusable.find((t) => path.includes(t));
    if (tag && tag !== this.#stop) {
      this.#stop = tag;
      this.#syncTabbable();
    }
  };

  #onKeydown = (event: KeyboardEvent): void => {
    const keys = ['ArrowLeft', 'ArrowRight', 'Home', 'End'];
    if (!keys.includes(event.key)) return;
    const focusable = this.#focusable;
    if (!focusable.length) return;
    const path = event.composedPath();
    const current = focusable.find((t) => path.includes(t));
    if (!current) return;
    const rtl = getComputedStyle(this).direction === 'rtl';
    const next = rovingStep(
      focusable.indexOf(current),
      event.key,
      focusable.length,
      rtl,
    );
    if (next === null) return;
    event.preventDefault();
    const target = focusable[next];
    if (target && target !== current) this.#activate(target);
  };

  override willUpdate(): void {
    this.#adopt();
  }

  override updated(): void {
    const released = this.#released;
    this.#released = null;
    if (released) {
      this.#announce(tagMessages.removed(released.text, this.#tags.length));
      this.#focusAfter(released.index);
    }
    if (!this.label)
      console.error(
        '[prism-tag-group] `label` is required: a group needs an accessible name.',
        this,
      );
    const focusable = this.#focusable;
    const mixed =
      focusable.some((t) => t.selectable) &&
      focusable.some((t) => t.dismissible);
    if (mixed)
      console.error(
        '[prism-tag-group] Do not mix `selectable` and `dismissible` tags in one group.',
        this,
      );
  }

  override render() {
    const empty = this.#tags.length === 0;
    const labelId = `${this.#id}-label`;
    return html`
      <span
        part="label"
        id=${labelId}
        class=${this.hideLabel ? 'visually-hidden' : nothing}
        >${this.label}</span
      >
      <ul part="list" aria-labelledby=${labelId} tabindex="-1">
        ${this.#tags.map(
          (tag) =>
            html`<li part="item">
              <slot name=${tag.slot} @slotchange=${this.#onSlot}></slot>
            </li>`,
        )}
      </ul>
      <div part="empty" ?hidden=${!empty}>
        <slot name="empty"></slot>
      </div>
      <output part="status" class="visually-hidden" aria-live="polite"></output>
      <slot @slotchange=${this.#onSlot} hidden></slot>
    `;
  }
}
