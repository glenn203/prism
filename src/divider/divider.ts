import { LitElement, css } from 'lit';
import { property } from 'lit/decorators.js';

export type DividerOrientation = 'horizontal' | 'vertical';

/**
 * A thin rule that separates content. Decorative by default (hidden from
 * assistive tech). Set `semantic` to expose it as a separator.
 *
 * The host is the rule. A shadow `<hr>` would always be a separator, needs
 * user-agent style resets, and cannot express vertical orientation on its
 * own, so ElementInternals on the host is the simpler correct API.
 *
 * @tag prism-divider
 */
export class PrismDivider extends LitElement {
  static override styles = css`
    :host {
      display: block;
      box-sizing: border-box;
      inline-size: 100%;
      block-size: var(--prism-border-width);
    }
    :host([hidden]) {
      display: none;
    }
    :host([orientation='vertical']) {
      align-self: stretch;
      flex: none;
      inline-size: var(--prism-border-width);
      block-size: auto;
    }
  `;

  /** `horizontal` (default) or `vertical`. */
  @property({ reflect: true })
  orientation: DividerOrientation = 'horizontal';

  /** Expose a separator to assistive tech. Off: decorative, hidden from AT. */
  @property({ type: Boolean, reflect: true })
  semantic = false;

  readonly #internals = this.attachInternals();

  override willUpdate(): void {
    const orientation =
      this.orientation === 'vertical' ? 'vertical' : 'horizontal';
    const role = this.semantic ? 'separator' : 'none';
    const hidden = this.semantic ? null : 'true';
    const ariaOrientation = this.semantic ? orientation : null;
    this.#internals.role = role;
    this.#internals.ariaHidden = hidden;
    this.#internals.ariaOrientation = ariaOrientation;
    // The ARIA mixin is what Playwright and some AT read; keep it in sync.
    this.role = role;
    this.ariaHidden = hidden;
    this.ariaOrientation = ariaOrientation;
  }
}
