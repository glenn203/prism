import { css } from 'lit';
import { shadowDocumentTheme } from './shadow-document-theme.generated.js';

/** @internal Theme look for default controls that render in a card or list
 *  shadow. Document selectors cannot reach them. Button and Icon button
 *  colours come from the same theme sections as theme.css (generated);
 *  this file only adds skeleton rules the document theme cannot apply
 *  inside a card or list shadow. */
export const shadowControlTheme = [
  shadowDocumentTheme,
  css`
    prism-card-skeleton::part(line) {
      border-radius: var(--prism-radius-3);
      animation: prism-card-pulse 1.6s var(--prism-ease-standard) infinite;
    }
    prism-card-skeleton[shape='card']::part(base) {
      border: var(--prism-border-width) solid var(--prism-color-border);
      border-radius: var(--prism-radius-7);
    }
    @keyframes prism-card-pulse {
      50% {
        opacity: 0.45;
      }
    }
    @media (prefers-reduced-motion: reduce) {
      prism-card-skeleton::part(line) {
        animation: none;
      }
    }
    @media (forced-colors: active) {
      prism-card-skeleton::part(line) {
        background: GrayText;
      }
      prism-card-skeleton[shape='card']::part(base) {
        border-color: CanvasText;
      }
    }
  `,
];
