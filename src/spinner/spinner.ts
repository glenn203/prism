import { LitElement, css, html } from 'lit';
import { property } from 'lit/decorators.js';

/**
 * An indeterminate loading indicator. The host is a `status` region named
 * by `label`; the drawing is hidden from assistive tech.
 *
 * The arc turns at a steady pace while its length grows and shrinks, so the
 * motion reads as easing in and out. Under reduced motion it holds still and
 * pulses its opacity.
 *
 * @tag prism-spinner
 * @csspart track - The full circle behind the arc.
 * @csspart arc - The moving arc.
 * @cssprop [--prism-spinner-size=1em] - Width and height. Follows font size by default.
 */
export class PrismSpinner extends LitElement {
  static override styles = css`
    :host {
      display: inline-block;
      vertical-align: middle;
      inline-size: var(--prism-spinner-size, 1em);
      block-size: var(--prism-spinner-size, 1em);
      flex: none;
    }
    :host([hidden]) {
      display: none;
    }
    svg {
      display: block;
      inline-size: 100%;
      block-size: 100%;
      animation: prism-spinner-turn 1.6s linear infinite;
    }
    circle {
      fill: none;
      stroke: currentColor;
      stroke-width: calc(var(--prism-border-width) * 2);
      vector-effect: non-scaling-stroke;
    }
    [part='arc'] {
      stroke-linecap: round;
      stroke-dasharray: 1 200;
      animation: prism-spinner-dash 1.4s var(--prism-ease-settle) infinite;
    }
    @keyframes prism-spinner-turn {
      to {
        transform: rotate(1turn);
      }
    }
    /* pathLength is 100: the arc grows to most of the ring, then its tail
       catches up, so it never stops moving and never closes. */
    @keyframes prism-spinner-dash {
      0% {
        stroke-dasharray: 1 200;
        stroke-dashoffset: 0;
      }
      50% {
        stroke-dasharray: 65 200;
        stroke-dashoffset: -20;
      }
      100% {
        stroke-dasharray: 65 200;
        stroke-dashoffset: -99;
      }
    }
    @keyframes prism-spinner-pulse {
      0%,
      100% {
        opacity: 0.5;
      }
      50% {
        opacity: 1;
      }
    }
    @media (prefers-reduced-motion: reduce) {
      :host {
        animation: prism-spinner-pulse 2s ease-in-out infinite;
      }
      svg,
      [part='arc'] {
        animation: none;
      }
      [part='arc'] {
        stroke-dasharray: 65 200;
      }
    }
  `;

  /** Accessible name. Defaults to "Loading…". */
  @property() label = '';

  readonly #internals = this.attachInternals();

  override willUpdate(): void {
    const name = this.label || 'Loading…';
    this.#internals.role = 'status';
    this.#internals.ariaLabel = name;
    // The ARIA mixin is what Playwright and some AT read; keep it in sync.
    this.role = 'status';
    this.ariaLabel = name;
  }

  override render() {
    return html`<svg viewBox="0 0 48 48" aria-hidden="true">
      <circle part="track" cx="24" cy="24" r="20"></circle>
      <circle
        part="arc"
        cx="24"
        cy="24"
        r="20"
        pathLength="100"
        transform="rotate(-90 24 24)"
      ></circle>
    </svg>`;
  }
}
