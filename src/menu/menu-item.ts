import { LitElement, css, html, nothing } from 'lit';
import { property } from 'lit/decorators.js';
import { CheckMark, checkMarkStyles } from '../internal/check-mark.js';
import { stateLayer } from '../internal/state-layer.js';
import { textRole } from '../internal/control-styles.js';
import { toggleState } from '../internal/states.js';

/**
 * One action in a `prism-menu`. Light-DOM child of the menu so the menu can
 * roving-focus it.
 *
 * @tag prism-menu-item
 * @slot - The item label.
 * @csspart base - The row.
 * @csspart check - The check of a checkable item (draws in and out).
 * @cssstate active - Keyboard focus is on this item.
 * @cssstate checked - A checkable item that is on.
 * @cssstate disabled - Not actionable; skipped by arrow keys.
 */
export class PrismMenuItem extends LitElement {
  static override styles = [
    checkMarkStyles,
    css`
      :host {
        display: block;
        cursor: default;
        outline: none;
      }
      :host([hidden]) {
        display: none;
      }
      [part='base'] {
        display: flex;
        align-items: center;
        gap: var(--prism-space-2, 0.5rem);
        padding-inline: var(--prism-space-3, 0.75rem);
        padding-block: var(--prism-space-2, 0.5rem);
        ${textRole('body')}
      }
    `,
    stateLayer("[part='base']"),
  ];

  /** Passed to `prism-menu-select`. Falls back to the text content. */
  @property() value = '';
  @property({ type: Boolean, reflect: true }) disabled = false;
  /** Makes this a checkbox item: activating it flips `checked` and the menu stays open. */
  @property({ type: Boolean, reflect: true }) checkable = false;
  /** Whether a checkable item is on. */
  @property({ type: Boolean, reflect: true }) checked = false;

  readonly #internals = this.attachInternals();
  readonly #check = new CheckMark(this);

  get resolvedValue(): string {
    return this.value || (this.textContent ?? '').trim();
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.#syncRole();
    // A-5 exception: a menuitem host has to be programmatically
    // focusable for roving focus. ElementInternals has no tabindex, and an
    // inner control would take the role away from the host.
    this.tabIndex = -1;
    this.addEventListener('focus', this.#onFocus);
    this.addEventListener('blur', this.#onBlur);
    this.addEventListener('click', this.#onClickCapture, { capture: true });
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.removeEventListener('focus', this.#onFocus);
    this.removeEventListener('blur', this.#onBlur);
    this.removeEventListener('click', this.#onClickCapture, { capture: true });
  }

  override willUpdate(): void {
    toggleState(this.#internals, 'disabled', this.disabled);
    toggleState(this.#internals, 'checked', this.checkable && this.checked);
    this.#syncRole();
    this.#check.set(this.checkable && this.checked);
  }

  override firstUpdated(): void {
    this.#check.ready();
  }

  #syncRole(): void {
    this.#internals.role = this.checkable ? 'menuitemcheckbox' : 'menuitem';
    this.#internals.ariaDisabled = this.disabled ? 'true' : null;
    this.#internals.ariaChecked = this.checkable ? String(this.checked) : null;
  }

  readonly #onFocus = (): void => toggleState(this.#internals, 'active', true);
  readonly #onBlur = (): void => toggleState(this.#internals, 'active', false);
  readonly #onClickCapture = (event: Event): void => {
    if (this.disabled) {
      event.preventDefault();
      event.stopImmediatePropagation();
    } else if (this.checkable) this.checked = !this.checked;
  };

  override render() {
    return html`<div part="base">
      ${this.checkable ? this.#check.render() : nothing}<slot></slot>
    </div>`;
  }
}
