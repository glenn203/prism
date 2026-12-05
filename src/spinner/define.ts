import { PrismSpinner } from './spinner.js';

if (!customElements.get('prism-spinner'))
  customElements.define('prism-spinner', PrismSpinner);

declare global {
  interface HTMLElementTagNameMap {
    'prism-spinner': PrismSpinner;
  }
}
