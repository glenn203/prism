/** @internal */
import { css } from 'lit';
import { shadowControlTheme } from './shadow-theme.js';

export const cardListStyles = [
  shadowControlTheme,
  css`
    :host {
      display: block;
      container-type: inline-size;
    }
    [part='grid'] {
      display: grid;
      grid-template-columns: minmax(0, 1fr);
      gap: var(--prism-space-4, 1rem);
      align-items: stretch;
    }
    /* Columns follow the list's width (same four widths as the page). */
    @container (min-width: 640px) {
      [part='grid'] {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
    }
    @container (min-width: 1024px) {
      [part='grid'] {
        grid-template-columns: repeat(3, minmax(0, 1fr));
      }
    }
    @container (min-width: 1280px) {
      [part='grid'] {
        grid-template-columns: repeat(4, minmax(0, 1fr));
      }
    }
    :host([columns='1']) [part='grid'] {
      grid-template-columns: minmax(0, 1fr);
    }
    ::slotted(prism-card),
    ::slotted(prism-card-skeleton) {
      min-inline-size: 0;
    }
    [part='toolbar'],
    [part='pager'],
    [part='state'] {
      display: block;
    }
    [part='toolbar']:not(:has(::slotted(*))),
    [part='pager']:not(:has(::slotted(*))) {
      display: none;
    }
    [part='toolbar'] {
      margin-block-end: var(--prism-space-3, 0.75rem);
    }
    [part='pager'] {
      margin-block-start: var(--prism-space-4, 1rem);
    }
    [part='busy'] {
      display: block;
      block-size: 2px;
      margin-block-end: var(--prism-space-2, 0.5rem);
    }
    [part='busy'][hidden] {
      display: none;
    }
    :host {
      position: relative;
    }
    /* PROPOSED (page: a 2px line with an 8px dot): private sizes. */
    [part='drop-line'] {
      --_drop-line-width: 2px;
      --_drop-dot-size: 8px;
      position: absolute;
      pointer-events: none;
      z-index: 2;
    }
    [part='drop-line'][hidden] {
      display: none;
    }
    [part='drop-line']:not([data-prism-vertical]) {
      block-size: var(--_drop-line-width);
      margin-block-start: calc(var(--_drop-line-width) / -2);
    }
    [part='drop-line'][data-prism-vertical] {
      inline-size: var(--_drop-line-width);
      margin-inline-start: calc(var(--_drop-line-width) / -2);
    }
    [part='drop-dot'] {
      position: absolute;
      inline-size: var(--_drop-dot-size);
      block-size: var(--_drop-dot-size);
      border-radius: 50%;
    }
    [part='drop-line']:not([data-prism-vertical]) [part='drop-dot'] {
      inset-inline-start: 0;
      inset-block-start: calc(
        (var(--_drop-line-width) - var(--_drop-dot-size)) / 2
      );
    }
    [part='drop-line'][data-prism-vertical] [part='drop-dot'] {
      inset-block-start: 0;
      inset-inline-start: calc(
        (var(--_drop-line-width) - var(--_drop-dot-size)) / 2
      );
    }
  `,
  css`
    [data-prism-list-state] {
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      gap: var(--prism-space-2, 0.5rem);
      padding-block: var(--prism-space-8, 2rem);
      color: var(--prism-color-text, inherit);
    }
    [data-prism-list-state] p {
      margin: 0;
    }
    [data-prism-selection-bar] {
      display: flex;
      align-items: center;
      gap: var(--prism-space-3, 0.75rem);
      color: var(--prism-color-text, inherit);
    }
    [data-prism-count] {
      font-weight: var(--prism-font-weight-semibold, 600);
      border-radius: var(--prism-radius-3, 0.25rem);
    }
    [data-prism-count]:focus-visible {
      outline: 2px solid var(--prism-color-focus-ring, currentColor);
      outline-offset: var(--prism-focus-ring-offset, 2px);
    }
    [data-prism-pager] {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: center;
      gap: var(--prism-space-3, 0.75rem);
      color: var(--prism-color-text, inherit);
    }
    [data-prism-page-size] {
      display: inline-flex;
      align-items: center;
      gap: var(--prism-space-2, 0.5rem);
      color: var(--prism-color-text-muted, inherit);
    }
    [data-prism-page-size] select {
      box-sizing: border-box;
      min-block-size: 1.5rem;
      min-inline-size: 1.5rem;
      padding-block: var(--prism-space-1, 0.25rem);
      padding-inline: var(--prism-space-2, 0.5rem);
      color: var(--prism-color-text, inherit);
      background: var(--prism-color-bg, Canvas);
      border: var(--prism-border-width, 1px) solid
        var(--prism-color-border-strong, currentColor);
      border-radius: var(--prism-radius-5, 0.5rem);
      font-family: var(--prism-font-family-sans, system-ui, sans-serif);
      font-size: var(--prism-text-label-font-size, 0.875rem);
      font-weight: var(--prism-text-label-font-weight, 500);
      line-height: 1;
    }
    [data-prism-page-size] select:focus-visible {
      outline: 2px solid var(--prism-color-focus-ring, currentColor);
      outline-offset: var(--prism-focus-ring-offset, 2px);
    }
  `,
];
