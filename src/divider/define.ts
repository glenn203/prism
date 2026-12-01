import { PrismDivider } from './divider.js';

if (!customElements.get('prism-divider'))
  customElements.define('prism-divider', PrismDivider);

declare global {
  interface HTMLElementTagNameMap {
    'prism-divider': PrismDivider;
  }
}
