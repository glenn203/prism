/** @internal */
import type { ReactiveController, ReactiveControllerHost } from 'lit';

export interface CollapseHost extends ReactiveControllerHost, HTMLElement {
  type: string;
  open: boolean;
  storageKey?: string;
}

/** Open state and session memory for a collapsible card. */
export class CollapseController implements ReactiveController {
  readonly #host: CollapseHost;

  constructor(host: CollapseHost) {
    this.#host = host;
    host.addController(this);
  }

  get #storeKey(): string | null {
    const key = this.#host.storageKey;
    return key ? `prism-card:${key}` : null;
  }

  hostConnected(): void {
    this.restore();
    this.#host.addEventListener('prism-card-expand', this.#onExpand);
  }

  hostDisconnected(): void {
    this.#host.removeEventListener('prism-card-expand', this.#onExpand);
  }

  restore(): void {
    const key = this.#storeKey;
    if (!key || this.#host.type !== 'collapsible') return;
    try {
      const v = sessionStorage.getItem(key);
      if (v === '1') this.#host.open = true;
      else if (v === '0') this.#host.open = false;
    } catch {
      /* storage blocked: stay with the attribute */
    }
  }

  persist(): void {
    const key = this.#storeKey;
    if (!key || this.#host.type !== 'collapsible') return;
    try {
      sessionStorage.setItem(key, this.#host.open ? '1' : '0');
    } catch {
      /* storage blocked */
    }
  }

  updated(changed: Map<PropertyKey, unknown>): void {
    if (changed.has('open') && changed.get('open') !== undefined)
      this.persist();
  }

  #onExpand = (event: Event): void => {
    if (this.#host.type !== 'collapsible') return;
    const title = this.#host.querySelector(
      ':scope > prism-card-title[slot="header"]',
    );
    // Only this card's own title; a nested collapsible handles itself.
    if (
      event.composedPath()[0] instanceof Element &&
      title &&
      !event.composedPath().includes(title)
    )
      return;
    event.stopPropagation();
    this.#host.open = !this.#host.open;
    this.#host.dispatchEvent(
      new CustomEvent('prism-card-open-change', {
        bubbles: true,
        composed: true,
        detail: { open: this.#host.open },
      }),
    );
  };
}
