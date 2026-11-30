import { LitElement, css, html } from 'lit';
import { property } from 'lit/decorators.js';

/**
 * A big number for a widget, with an optional label.
 *
 * @tag prism-card-metric
 * @slot - The number, already formatted for the reader's locale.
 * @csspart value - The number.
 * @csspart label - The label under the number.
 */
export class PrismCardMetric extends LitElement {
  static override styles = css`
    :host {
      /* Metric text: 28px / 36px, weight 600, tabular. Not in tokens/*.json. */
      --_metric-font-family: var(
        --prism-font-family-sans,
        Inter,
        ui-sans-serif,
        system-ui,
        sans-serif
      );
      --_metric-font-size: var(--prism-text-heading-1-font-size, 1.75rem);
      --_metric-line-height: var(--prism-font-line-height-36, 2.25rem);
      --_metric-font-weight: var(--prism-font-weight-semibold, 600);
      /* Supporting style (decided 12/20) (12/20/400), as the card meta. */
      --_supporting-font-size: var(--prism-text-supporting-font-size, 0.75rem);
      --_supporting-line-height: var(--prism-font-line-height-20, 1.25rem);
      --_supporting-font-weight: var(--prism-font-weight-regular, 400);
      display: block;
      min-inline-size: 0;
    }
    :host([hidden]) {
      display: none;
    }
    [part='value'] {
      font-family: var(--_metric-font-family);
      font-size: var(--_metric-font-size);
      line-height: var(--_metric-line-height);
      font-weight: var(--_metric-font-weight);
      font-variant-numeric: tabular-nums;
      overflow-wrap: anywhere;
    }
    [part='label'] {
      font-family: var(--_metric-font-family);
      font-size: var(--_supporting-font-size);
      line-height: var(--_supporting-line-height);
      font-weight: var(--_supporting-font-weight);
    }
    [part='label'][hidden] {
      display: none;
    }
  `;

  /** What the number counts, for example "Items". */
  @property() label = '';

  override render() {
    return html`<div part="value"><slot></slot></div>
      <div part="label" ?hidden=${!this.label}>${this.label}</div>`;
  }
}
