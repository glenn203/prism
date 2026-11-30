/** @internal */
import { html, type TemplateResult } from 'lit';

export type CardContentState = 'loading' | 'error' | 'empty';

/** Default content that replaces the card body for a loading, error or empty state. */
export function cardStateTemplate(
  state: CardContentState | undefined,
  stateMessage: string,
  widget: boolean,
  onRetry: () => void,
  onChangeRange: () => void,
): TemplateResult | null {
  if (state === 'loading')
    return html`<prism-card-skeleton lines="3"></prism-card-skeleton>`;
  if (state === 'error')
    return html`<div data-prism-card-state="error">
      <p>${stateMessage || "This couldn't be loaded."}</p>
      <prism-button
        variant="secondary"
        size="sm"
        type="button"
        @click=${onRetry}
        >Retry</prism-button
      >
    </div>`;
  if (state === 'empty')
    return html`<div data-prism-card-state="empty">
      <p>${widget ? 'No data for this range' : 'Nothing to show'}</p>
      ${
        widget
          ? html`<prism-button
              variant="ghost"
              size="sm"
              type="button"
              @click=${onChangeRange}
              >Change range</prism-button
            >`
          : null
      }
    </div>`;
  return null;
}

export function cardStatusText(
  state: CardContentState | undefined,
  stateMessage: string,
  widget: boolean,
): string {
  if (state === 'loading') return 'Loading';
  if (state === 'error') return stateMessage || "This couldn't be loaded.";
  if (state === 'empty')
    return widget ? 'No data for this range' : 'Nothing to show';
  return '';
}
