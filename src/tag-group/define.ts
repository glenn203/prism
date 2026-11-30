import { PrismTagGroup } from './tag-group.js';

if (!customElements.get('prism-tag-group'))
  customElements.define('prism-tag-group', PrismTagGroup);

declare global {
  interface HTMLElementTagNameMap {
    'prism-tag-group': PrismTagGroup;
  }
}
