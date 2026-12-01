/** @internal */
import { html, type TemplateResult } from 'lit';

/** Common page sizes are 12, 24 and 48. */
export const CARD_LIST_PAGE_SIZES = [12, 24, 48] as const;
export type CardListPageSize = (typeof CARD_LIST_PAGE_SIZES)[number];

export const LIST_STATES = [
  'loading',
  'refreshing',
  'empty',
  'no-matches',
  'error',
] as const;
export type ListState = (typeof LIST_STATES)[number];

export function selectionBarTemplate(
  count: number,
  onClear: () => void,
): TemplateResult {
  return html`<div data-prism-selection-bar>
    <span data-prism-count tabindex="-1">${count} selected</span>
    ${
      count > 0
        ? html`<prism-button
            variant="ghost"
            intent="neutral"
            size="sm"
            type="button"
            @click=${onClear}
            >Clear selection</prism-button
          >`
        : null
    }
  </div>`;
}

export function skeletonTemplate(count: number): TemplateResult {
  const n = Math.max(1, Math.min(48, count));
  return html`${Array.from(
    { length: n },
    () => html`<prism-card-skeleton shape="card"></prism-card-skeleton>`,
  )}`;
}

export function listStateTemplate(
  state: ListState | undefined,
  stateMessage: string,
  onClearFilters: () => void,
  onRetry: () => void,
): { state: TemplateResult | null; empty: TemplateResult | null } {
  if (state === 'no-matches')
    return {
      state: html`<div data-prism-list-state="no-matches">
        <p>No matches</p>
        <prism-button
          variant="soft"
          intent="accent"
          type="button"
          @click=${onClearFilters}
          >Clear filters</prism-button
        >
      </div>`,
      empty: null,
    };
  if (state === 'error')
    return {
      state: html`<div data-prism-list-state="error">
        <p>${stateMessage || "The cards couldn't be loaded."}</p>
        <prism-button
          variant="soft"
          intent="accent"
          type="button"
          @click=${onRetry}
          >Retry</prism-button
        >
      </div>`,
      empty: null,
    };
  if (state === 'empty')
    return {
      state: null,
      empty: html`<div data-prism-list-state="empty">
        <p>Nothing here yet</p>
      </div>`,
    };
  return { state: null, empty: null };
}

export function pagerTemplate(
  loadMore: boolean,
  total: number | undefined,
  page: number,
  pageSize: number,
  onLoadMore: () => void,
  onPrev: (page: number) => void,
  onNext: (page: number) => void,
  onSize: (event: Event) => void,
): TemplateResult | null {
  if (loadMore)
    return html`<div data-prism-pager>
      <prism-button
        variant="soft"
        intent="accent"
        type="button"
        @click=${onLoadMore}
        >Load more</prism-button
      >
    </div>`;
  if (total === undefined) return null;
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const current = Math.min(Math.max(1, page), pages);
  return html`<nav aria-label="Pagination" data-prism-pager>
    <prism-button
      variant="ghost"
      intent="neutral"
      size="sm"
      type="button"
      ?disabled=${current <= 1}
      @click=${() => onPrev(current - 1)}
      >Previous</prism-button
    >
    <span data-prism-page>Page ${current} of ${pages}</span>
    <prism-button
      variant="ghost"
      intent="neutral"
      size="sm"
      type="button"
      ?disabled=${current >= pages}
      @click=${() => onNext(current + 1)}
      >Next</prism-button
    >
    <label data-prism-page-size
      >Per page
      <select @change=${onSize}>
        ${CARD_LIST_PAGE_SIZES.map(
          (n) =>
            html`<option value=${n} ?selected=${n === pageSize}>${n}</option>`,
        )}
      </select>
    </label>
  </nav>`;
}
