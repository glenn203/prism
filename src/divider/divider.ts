import { LitElement, css, html } from 'lit';
import { property } from 'lit/decorators.js';
import { devError } from '../internal/dev.js';
import { toggleState } from '../internal/states.js';

export type DividerOrientation = 'horizontal' | 'vertical';
export type DividerLabelPosition = 'start' | 'center' | 'end';

/**
 * A thin rule that separates content. Decorative by default (hidden from
 * assistive tech). Set `semantic` to expose it as a separator. The default
 * slot is an optional label; when it is empty the divider is a single line.
 *
 * The host is a box across the line's axis, with the line centered in it. A
 * shadow `<hr>` would always be a separator, needs user-agent style resets,
 * and cannot express vertical orientation on its own, so ElementInternals
 * on the host is the simpler correct API.
 *
 * Labels are horizontal only. When `orientation` is `vertical`, the slot is
 * ignored and the divider stays a single vertical line.
 *
 * @tag prism-divider
 * @slot - Optional label. Ignored when `orientation` is `vertical`.
 * @csspart line - A line segment on either side of the label.
 * @cssstate labelled - The default slot has content and the divider is horizontal.
 * @cssprop [--prism-divider-size] - Size of the host box across the line.
 *   Defaults to `--prism-space-2` (8px), or `--prism-space-6` (24px) when
 *   labelled. Overridable in both cases. No effect on line thickness.
 */
export class PrismDivider extends LitElement {
  static override styles = css`
    :host {
      display: flex;
      align-items: center;
      box-sizing: border-box;
      inline-size: 100%;
      block-size: var(--prism-divider-size, var(--prism-space-2));
    }
    :host([hidden]) {
      display: none;
    }
    :host([orientation='vertical']) {
      flex-direction: column;
      align-self: stretch;
      flex: none;
      inline-size: var(--prism-divider-size, var(--prism-space-2));
      block-size: auto;
    }
    :host(:state(labelled)) {
      block-size: var(--prism-divider-size, var(--prism-space-6));
      gap: var(--prism-space-3);
    }
    .line {
      flex: 1 1 0;
      min-inline-size: 0;
      min-block-size: 0;
      block-size: var(--prism-border-width);
    }
    :host([orientation='vertical']) .line {
      inline-size: var(--prism-border-width);
      block-size: auto;
    }
    slot {
      display: none;
    }
    :host(:state(labelled)) slot {
      display: block;
      flex: 0 1 auto;
    }
    :host(:state(labelled)[label-position='start']) .line-start {
      flex: 0 0 var(--prism-space-8);
    }
    :host(:state(labelled)[label-position='end']) .line-end {
      flex: 0 0 var(--prism-space-8);
    }
  `;

  /** `horizontal` (default) or `vertical`. */
  @property({ reflect: true })
  orientation: DividerOrientation = 'horizontal';

  /** Expose a separator to assistive tech. Off: decorative, hidden from AT. */
  @property({ type: Boolean, reflect: true })
  semantic = false;

  /**
   * Where the label sits when the slot is filled. `start` and `end` keep a
   * short line on the near side. Horizontal only.
   */
  @property({ reflect: true, attribute: 'label-position' })
  labelPosition: DividerLabelPosition = 'center';

  readonly #internals = this.attachInternals();
  #hasLabel = false;
  #labelText = '';

  override willUpdate(): void {
    this.#syncLabelledState();
    this.#syncAria();
    this.#warnIfVerticalLabel();
  }

  override render() {
    return html`
      <div class="line line-start" part="line" aria-hidden="true"></div>
      <slot @slotchange=${this.#onSlotChange}></slot>
      <div class="line line-end" part="line" aria-hidden="true"></div>
    `;
  }

  #onSlotChange = (event: Event) => {
    const slot = event.target;
    if (!(slot instanceof HTMLSlotElement)) return;
    const nodes = slot.assignedNodes({ flatten: true });
    this.#hasLabel = nodes.some((node) => {
      if (node.nodeType === Node.ELEMENT_NODE) return true;
      return (node.textContent ?? '').trim().length > 0;
    });
    this.#labelText = nodes
      .map((node) => node.textContent ?? '')
      .join('')
      .trim();
    this.#syncLabelledState();
    this.#syncAria();
    this.#warnIfVerticalLabel();
  };

  #isVertical(): boolean {
    return this.orientation === 'vertical';
  }

  #syncLabelledState(): void {
    toggleState(
      this.#internals,
      'labelled',
      this.#hasLabel && !this.#isVertical(),
    );
  }

  #syncAria(): void {
    const vertical = this.#isVertical();
    const labelled = this.#hasLabel && !vertical;
    const semantic = this.semantic;
    const role = semantic ? 'separator' : 'none';
    // Decorative labelled text must stay readable, so the host is hidden
    // only when there is no label to expose.
    const hidden = !semantic && !labelled ? 'true' : null;
    const ariaOrientation = semantic
      ? vertical
        ? 'vertical'
        : 'horizontal'
      : null;
    const ariaLabel = semantic && labelled ? this.#labelText || null : null;

    this.#internals.role = role;
    this.#internals.ariaHidden = hidden;
    this.#internals.ariaOrientation = ariaOrientation;
    this.#internals.ariaLabel = ariaLabel;
    // The ARIA mixin is what Playwright and some AT read; keep it in sync.
    this.role = role;
    this.ariaHidden = hidden;
    this.ariaOrientation = ariaOrientation;
    this.ariaLabel = ariaLabel;
  }

  #warnIfVerticalLabel(): void {
    if (!this.#hasLabel || !this.#isVertical()) return;
    devError(
      this,
      'Labels are supported only when orientation is horizontal. The label is ignored when orientation is vertical.',
    );
  }
}
