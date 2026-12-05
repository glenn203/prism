import { PrismSkeleton } from './skeleton.js';

if (!customElements.get('prism-skeleton'))
  customElements.define('prism-skeleton', PrismSkeleton);

declare global {
  interface HTMLElementTagNameMap {
    'prism-skeleton': PrismSkeleton;
  }
}
