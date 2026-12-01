import { LitElement, css, html } from 'lit';
import { property } from 'lit/decorators.js';
import { toggleState } from '../internal/states.js';
import { devError } from '../internal/dev.js';
import { emitInternal } from '../events.js';

/**
 * One choice in a radio group: `<prism-radio value="weekly" label="Weekly">`
 * inside a `<prism-radio-group>`, which draws the native radio input, owns the
 * selected value, the form value and the arrow keys. A radio on its own
 * selects nothing.
 *
 * @tag prism-radio
 * @slot - Extra label content, shown after `label`.
 * @cssstate checked - This radio is selected.
 * @cssstate disabled - This radio is disabled.
 */
export class PrismRadio extends LitElement {
  static override styles = css`
    :host([hidden]) {
      display: none;
    }
  `;

  /** Selected. Set by the group from its `value`. Reflected. */
  @property({ type: Boolean, reflect: true }) checked = false;

  /** Value the group takes when this radio is picked. */
  @property() value = '';

  /** Required. The choice's name: "Weekly". */
  @property() label = '';

  /** Help text under the label. */
  @property() description = '';

  /** Disables this radio. Reflected. */
  @property({ type: Boolean, reflect: true }) disabled = false;

  /** Set by the group: its native input, for `focus()` and `click()`. */
  input: HTMLInputElement | null = null;

  readonly #internals = this.attachInternals();

  override focus(options?: FocusOptions): void {
    this.input?.focus(options);
  }

  /** Picks this radio as if the user had pressed it. */
  override click(): void {
    this.input?.click();
  }

  override willUpdate(): void {
    toggleState(this.#internals, 'checked', this.checked);
    toggleState(this.#internals, 'disabled', this.disabled);
    if (!this.label && !this.textContent?.trim())
      devError(this, '`label` is required: a radio needs an accessible name.');
  }

  override updated(changed: Map<PropertyKey, unknown>): void {
    // The group draws this radio, so tell it when the content or state moved.
    if (
      ['value', 'label', 'description', 'disabled'].some((k) => changed.has(k))
    )
      emitInternal(this, 'prism-radio-change');
  }

  override render() {
    return html`<span>${this.label}</span><slot></slot>`;
  }
}
