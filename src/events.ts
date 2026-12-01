export type PrismTagRemoveSource = 'pointer' | 'keyboard';

export interface PrismMenuSelectDetail {
  item: HTMLElement;
  value: string;
  checked: boolean;
}

export interface PrismOtpInputCompleteDetail {
  value: string;
}

export interface PrismSearchInputSubmitDetail {
  value: string;
}

export interface PrismTagRemoveRequestDetail {
  source: PrismTagRemoveSource;
}

export interface PrismTagSelectedChangeDetail {
  selected: boolean;
}

export interface PrismCardOpenChangeDetail {
  open: boolean;
}

export interface PrismCardSelectedChangeDetail {
  value: string;
  selected: boolean;
  card: HTMLElement;
}

export interface PrismSelectionChangeDetail {
  selected: string[];
  count: number;
}

export interface PrismCardListPageChangeDetail {
  page: number;
  pageSize: number;
}

export interface PrismCardListReorderDetail {
  value: string;
  card: HTMLElement;
  from: number;
  to: number;
  fromList: HTMLElement;
  toList: HTMLElement;
}

export interface PrismCardListReorderRevertDetail {
  value: string;
  card: HTMLElement;
}

/** Public Prism events, keyed by the event name. */
export interface PrismEventMap {
  'prism-menu-select': CustomEvent<PrismMenuSelectDetail>;
  'prism-otp-input-complete': CustomEvent<PrismOtpInputCompleteDetail>;
  'prism-search-input-submit': CustomEvent<PrismSearchInputSubmitDetail>;
  'prism-tag-remove-request': CustomEvent<PrismTagRemoveRequestDetail>;
  'prism-tag-selected-change': CustomEvent<PrismTagSelectedChangeDetail>;
  'prism-tag-trigger': CustomEvent<void>;
  'prism-card-open-change': CustomEvent<PrismCardOpenChangeDetail>;
  'prism-card-selected-change': CustomEvent<PrismCardSelectedChangeDetail>;
  'prism-card-group-selection-change': CustomEvent<PrismSelectionChangeDetail>;
  'prism-card-list-selection-change': CustomEvent<PrismSelectionChangeDetail>;
  'prism-card-list-page-change': CustomEvent<PrismCardListPageChangeDetail>;
  'prism-card-list-load-more-request': CustomEvent<void>;
  'prism-card-list-retry-request': CustomEvent<void>;
  'prism-card-list-clear-filters-request': CustomEvent<void>;
  'prism-card-list-reorder': CustomEvent<PrismCardListReorderDetail>;
  'prism-card-list-reorder-revert': CustomEvent<PrismCardListReorderRevertDetail>;
}

type DetailOf<K extends keyof PrismEventMap> =
  PrismEventMap[K] extends CustomEvent<infer D> ? D : never;

export type EmitOptions = {
  bubbles?: boolean;
  composed?: boolean;
  cancelable?: boolean;
};

/** Defaults for every public event. All bubble and compose; only submit is cancelable. */
export const PUBLIC_EVENT_OPTIONS = {
  'prism-menu-select': { bubbles: true, composed: true, cancelable: false },
  'prism-otp-input-complete': {
    bubbles: true,
    composed: true,
    cancelable: false,
  },
  'prism-search-input-submit': {
    bubbles: true,
    composed: true,
    cancelable: true,
  },
  'prism-tag-remove-request': {
    bubbles: true,
    composed: true,
    cancelable: false,
  },
  'prism-tag-selected-change': {
    bubbles: true,
    composed: true,
    cancelable: false,
  },
  'prism-tag-trigger': { bubbles: true, composed: true, cancelable: false },
  'prism-card-open-change': {
    bubbles: true,
    composed: true,
    cancelable: false,
  },
  'prism-card-selected-change': {
    bubbles: true,
    composed: true,
    cancelable: false,
  },
  'prism-card-group-selection-change': {
    bubbles: true,
    composed: true,
    cancelable: false,
  },
  'prism-card-list-selection-change': {
    bubbles: true,
    composed: true,
    cancelable: false,
  },
  'prism-card-list-page-change': {
    bubbles: true,
    composed: true,
    cancelable: false,
  },
  'prism-card-list-load-more-request': {
    bubbles: true,
    composed: true,
    cancelable: false,
  },
  'prism-card-list-retry-request': {
    bubbles: true,
    composed: true,
    cancelable: false,
  },
  'prism-card-list-clear-filters-request': {
    bubbles: true,
    composed: true,
    cancelable: false,
  },
  'prism-card-list-reorder': {
    bubbles: true,
    composed: true,
    cancelable: false,
  },
  'prism-card-list-reorder-revert': {
    bubbles: true,
    composed: true,
    cancelable: false,
  },
} as const satisfies { [K in keyof PrismEventMap]: Required<EmitOptions> };

/**
 * Dispatch a public Prism event. Names are literals from `PrismEventMap`.
 * Defaults: bubbling, composed, not cancelable.
 *
 * @internal
 */
export function emit<K extends keyof PrismEventMap>(
  host: EventTarget,
  name: K,
  ...rest: [DetailOf<K>] extends [void]
    ? [detail?: DetailOf<K>, options?: EmitOptions]
    : [detail: DetailOf<K>, options?: EmitOptions]
): boolean {
  const detail = rest[0];
  const options = rest[1] ?? {};
  const defaults = PUBLIC_EVENT_OPTIONS[name];
  return host.dispatchEvent(
    new CustomEvent(name, {
      detail,
      bubbles: options.bubbles ?? defaults.bubbles,
      composed: options.composed ?? defaults.composed,
      cancelable: options.cancelable ?? defaults.cancelable,
    }),
  );
}

/** @internal Non-bubbling child-to-parent signals. Not part of the public API. */
export type InternalEventName =
  'prism-option-change' | 'prism-radio-change' | 'prism-segment-change';

/**
 * Dispatch an internal child-to-parent event. It does not bubble or compose;
 * the parent listens on itself in the capture phase.
 *
 * @internal
 */
export function emitInternal(
  host: EventTarget,
  name: InternalEventName,
): boolean {
  return host.dispatchEvent(
    new Event(name, { bubbles: false, composed: false }),
  );
}

declare global {
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type -- event map augmentation
  interface HTMLElementEventMap extends PrismEventMap {}
}
