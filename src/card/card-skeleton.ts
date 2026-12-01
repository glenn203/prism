import { LitElement, css, html } from 'lit';
import { property } from 'lit/decorators.js';

/**
 * A loading placeholder: grey lines where text will be. The Skeleton component
 * is not built yet, so this is card-private and swappable.
 *
 * It is decorative: `aria-hidden`, never focusable. The loading state is
 * announced as text by whatever owns it (a card or a card list), so the
 * skeleton never carries information on its own.
 *
 * - `shape="text"` (default): `lines` lines of text.
 * - `shape="card"`: a whole card the same size as a real one (title line,
 *   description line, two content lines, a footer line).
 *
 * Line fill comes from `--prism-card-skeleton-fill`, then the
 * surface-pressed token, then a CanvasText-on-Canvas mix so it stays a
 * visible grey when no tokens are loaded.
 *
 * @tag prism-card-skeleton
 * @csspart base - The skeleton surface.
 * @csspart line - One line.
 * @cssprop [--prism-card-skeleton-fill] - Line fill. Defaults to the surface-pressed colour.
 */
export class PrismCardSkeleton extends LitElement {
  static override styles = css`
    :host {
      display: block;
      min-inline-size: 0;
    }
    :host([hidden]) {
      display: none;
    }
    [part='base'] {
      box-sizing: border-box;
      display: flex;
      flex-direction: column;
      gap: var(--prism-space-2, 0.5rem);
      block-size: 100%;
    }
    :host([shape='card']) [part='base'] {
      /* Same padding as the card, so heights match a real one. */
      padding: calc(
        var(--prism-unit, 0.25rem) * (var(--prism-density-pad-units, 2) + 2)
      );
      min-block-size: 10rem;
      gap: var(--prism-space-3, 0.75rem);
    }
    [part='line'] {
      display: block;
      block-size: 0.75rem;
      inline-size: 100%;
      background: var(
        --prism-card-skeleton-fill,
        var(
          --prism-color-surface-pressed,
          var(
            --prism-color-neutral-surface,
            color-mix(in srgb, CanvasText 18%, Canvas)
          )
        )
      );
    }
    [part='line']:last-child {
      inline-size: 60%;
    }
    :host([shape='card']) [part='line']:first-child {
      inline-size: 45%;
      block-size: 0.875rem;
    }
    :host([shape='card']) [part='line'][data-prism-footer] {
      margin-block-start: auto;
      inline-size: 30%;
    }
    @media (forced-colors: active) {
      [part='line'] {
        background: GrayText;
      }
      :host([shape='card']) [part='base'] {
        border-color: CanvasText;
      }
    }
  `;

  @property({ reflect: true }) shape: 'text' | 'card' = 'text';
  /** Text shape only. */
  @property({ type: Number }) lines = 3;

  readonly #internals = this.attachInternals();

  override connectedCallback(): void {
    super.connectedCallback();
    this.#internals.ariaHidden = 'true';
  }

  override render() {
    if (this.shape === 'card')
      return html`<div part="base">
        <span part="line"></span><span part="line"></span>
        <span part="line"></span><span part="line"></span>
        <span part="line" data-prism-footer></span>
      </div>`;
    const n = Math.max(1, Math.min(8, Math.round(this.lines) || 3));
    return html`<div part="base">
      ${Array.from({ length: n }, () => html`<span part="line"></span>`)}
    </div>`;
  }
}
