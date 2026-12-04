import { LitElement, css } from 'lit';
import { property } from 'lit/decorators.js';

export type SkeletonShape = 'text' | 'rect' | 'circle';

/**
 * A placeholder block shown while content loads. Decorative: the host is
 * hidden from assistive tech. Mark the loading region with
 * `aria-busy="true"` instead.
 *
 * The host is the block, with a soft sweep across it. Under reduced motion
 * the sweep stops and the block pulses its opacity. Set width and height
 * in your own CSS; `text` defaults to one line at full width.
 *
 * @tag prism-skeleton
 */
export class PrismSkeleton extends LitElement {
  static override styles = css`
    :host {
      display: block;
      box-sizing: border-box;
      inline-size: 100%;
      block-size: 1em;
      background-size: 200% 100%;
      animation: prism-skeleton-sweep 1.6s var(--prism-ease-settle) infinite;
    }
    :host([hidden]) {
      display: none;
    }
    :host([shape='rect']) {
      block-size: 6em;
    }
    :host([shape='circle']) {
      inline-size: 2.5em;
      block-size: auto;
      aspect-ratio: 1;
      border-radius: 50%;
    }
    @keyframes prism-skeleton-sweep {
      from {
        background-position: 100% 0;
      }
      to {
        background-position: -100% 0;
      }
    }
    @keyframes prism-skeleton-pulse {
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
        animation: prism-skeleton-pulse 2s ease-in-out infinite;
      }
    }
  `;

  /** `text` (default), `rect`, or `circle`. */
  @property({ reflect: true }) shape: SkeletonShape = 'text';

  readonly #internals = this.attachInternals();

  override connectedCallback(): void {
    super.connectedCallback();
    this.#internals.ariaHidden = 'true';
    // The ARIA mixin is what Playwright and some AT read; keep it in sync.
    this.ariaHidden = 'true';
  }
}
