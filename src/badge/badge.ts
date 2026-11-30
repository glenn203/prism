import { LitElement, css, html } from 'lit';
import { property } from 'lit/decorators.js';
import { TONE_VALUES, toneStatePalette } from '../internal/tones.js';
import { visuallyHidden } from '../internal/visually-hidden.js';
import type { TagTone } from '../tag/tag.js';
import { toggleState } from '../internal/states.js';

/**
 * A small count that sits on another control. The parent carries the name;
 * the badge carries the number. For a short status word, use Tag.
 *
 * @tag prism-badge
 * @csspart base - The badge box.
 * @cssstate empty - A zero count that is hidden.
 * @cssstate tone-accent - Effective tone (also tone-neutral, tone-info, tone-success, tone-warning, tone-danger).
 */
export class PrismBadge extends LitElement {
  static override styles = [
    toneStatePalette(),
    visuallyHidden,
    css`
      :host {
        /* Badge text: 12/16, weight 600, tabular figures. */
        --_badge-font-size: var(--prism-text-supporting-font-size, 0.75rem);
        --_badge-line-height: var(--prism-font-line-height-16, 1rem);
        --_badge-font-weight: var(--prism-font-weight-semibold, 600);
        display: inline-flex;
        vertical-align: middle;
      }
      :host([hidden]),
      :host(:state(empty)) {
        display: none;
      }
      [part='base'] {
        position: relative;
        box-sizing: border-box;
        display: inline-flex;
        align-items: center;
        gap: var(--prism-space-1, 0.25rem);
        min-block-size: 1.25rem;
        min-inline-size: 1.25rem;
        padding-inline: var(--prism-space-1, 0.25rem);
        justify-content: center;
        border: var(--prism-border-width, 1px) solid transparent;
        border-radius: var(--prism-radius-full, 9999px);
        font-family: var(--prism-font-family-sans, Inter, sans-serif);
        font-size: var(--_badge-font-size);
        line-height: var(--_badge-line-height);
        font-weight: var(--_badge-font-weight);
        font-variant-numeric: tabular-nums;
        white-space: nowrap;
      }
    `,
  ];

  /** The number. */
  @property({ type: Number }) count = 0;
  /** Above this it reads "{max}+". Use one cap across the product. */
  @property({ type: Number }) max = 99;
  /** Show a zero. Off by default (a zero badge is hidden). */
  @property({ type: Boolean, attribute: 'show-zero' }) showZero = false;
  /** Colour family. Defaults to accent. */
  @property({ reflect: true }) tone?: TagTone;

  readonly #internals = this.attachInternals();

  /** The tone in effect. */
  get effectiveTone(): TagTone {
    return this.tone ?? 'accent';
  }

  override willUpdate(): void {
    const empty = this.count <= 0 && !this.showZero;
    toggleState(this.#internals, 'empty', empty);
    const tone = this.effectiveTone;
    for (const t of TONE_VALUES)
      toggleState(this.#internals, `tone-${t}`, t === tone);
  }

  override render() {
    const over = this.count > this.max;
    return html`<span part="base"
      >${
        over
          ? html`<span aria-hidden="true">${this.max}+</span
              ><span class="visually-hidden">more than ${this.max}</span>`
          : this.count
      }</span
    >`;
  }
}
