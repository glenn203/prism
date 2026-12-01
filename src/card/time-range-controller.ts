/** @internal */
import type { ReactiveController, ReactiveControllerHost } from 'lit';
import { TIME_RANGE_ATTR } from './card-constants.js';

export interface TimeRangeHost extends ReactiveControllerHost, HTMLElement {
  type: string;
  range: string;
  pageRange: string;
}

/** Page time-range lookup and the widget's `prism-card-range` event. */
export class TimeRangeController implements ReactiveController {
  readonly #host: TimeRangeHost;
  #observer?: MutationObserver;
  #lastRange?: string;

  constructor(host: TimeRangeHost) {
    this.#host = host;
    host.addController(this);
  }

  get effectiveRange(): string {
    return this.#host.range || this.#host.pageRange;
  }

  get overridden(): boolean {
    return this.#host.type === 'widget' && !!this.#host.range;
  }

  hostConnected(): void {
    this.watch();
  }

  hostDisconnected(): void {
    this.#observer?.disconnect();
    this.#observer = undefined;
  }

  updated(changed: Map<PropertyKey, unknown>): void {
    if (changed.has('type')) this.watch();
    if (
      changed.has('range') ||
      changed.has('pageRange') ||
      changed.has('type')
    ) {
      const range = this.effectiveRange;
      const key = `${range}|${String(this.overridden)}`;
      if (this.#lastRange !== undefined && this.#lastRange !== key)
        this.#host.dispatchEvent(
          new CustomEvent('prism-card-range', {
            bubbles: true,
            composed: true,
            detail: { range, overridden: this.overridden },
          }),
        );
      this.#lastRange = key;
    }
  }

  watch(): void {
    this.#observer?.disconnect();
    this.#observer = undefined;
    if (this.#host.type !== 'widget') return;
    this.#sync();
    const src = this.#source();
    if (!src) return;
    this.#observer = new MutationObserver(this.#sync);
    this.#observer.observe(src, {
      attributes: true,
      attributeFilter: [TIME_RANGE_ATTR],
    });
  }

  #sync = (): void => {
    const src = this.#source();
    this.#host.pageRange = src?.getAttribute(TIME_RANGE_ATTR) ?? '';
  };

  /** Nearest ancestor (also across shadow roots) with the page range. */
  #source(): Element | null {
    let node: Node | null = this.#host.parentNode;
    if (!node) {
      const root = this.#host.getRootNode();
      node = root instanceof ShadowRoot ? root.host : null;
    }
    while (node) {
      if (node instanceof Element && node.hasAttribute(TIME_RANGE_ATTR))
        return node;
      const parent = node.parentNode;
      node = parent ?? (node instanceof ShadowRoot ? node.host : null);
    }
    return null;
  }
}
