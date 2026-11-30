/** @internal */
import { css } from 'lit';
import { stateLayer } from '../internal/state-layer.js';
import { shadowControlTheme } from './shadow-theme.js';

export const cardStyles = [
  shadowControlTheme,
  css`
    :host {
      /* PROPOSED (not in tokens/*.json): card padding is space-4 (16px) at
         default density, 12px compact, 20px comfortable. Built from the
         existing density pad units (compact 1, default 2, comfortable 3). */
      --_pad: calc(
        var(--prism-unit, 0.25rem) * (var(--prism-density-pad-units, 2) + 2)
      );
      /* Icon buttons and menus without a size follow this context (32px at
           default density, 24px compact, 40px comfortable; WCAG 2.5.8). */
      --_prism-control-size: sm;
      --_prism-context-control-height: var(--prism-control-height-sm, 2rem);
      display: block;
      position: relative;
      box-sizing: border-box;
      min-inline-size: 0;
    }
    :host([hidden]) {
      display: none;
    }
    [part='base'] {
      box-sizing: border-box;
      display: flex;
      flex-direction: column;
      block-size: 100%;
      min-inline-size: 0;
      padding: var(--_pad);
    }
    [part='header'] {
      /* start items | title | tag | spacer | actions. The title column is
         max-content so a Tag sits right after the title text. */
      display: grid;
      grid-template-columns:
        auto auto auto minmax(0, max-content) auto minmax(0, 1fr)
        auto;
      align-items: start;
      margin-block-end: var(--prism-space-3, 0.75rem);
    }
    [part='header'][hidden],
    [part='footer'][hidden] {
      display: none;
    }
    [part='header'] ::slotted(prism-card-handle) {
      grid-column: 1;
      grid-row: 1;
      margin-inline-end: var(--prism-space-2, 0.5rem);
    }
    /* Centre the 32px handle on the title's first line. */
    [part='header'] ::slotted(prism-card-handle) {
      margin-block: calc(
        (var(--prism-font-line-height-20, 1.25rem) - 2rem) / 2
      );
    }
    [part='header'] ::slotted(prism-card-handle[menu]) {
      margin-block: calc(
        (
            var(--prism-font-line-height-20, 1.25rem) - var(
                --prism-control-height-sm,
                2rem
              )
          ) /
          2
      );
    }
    [part='header'] ::slotted(prism-card-select) {
      grid-column: 2;
      grid-row: 1;
      margin-inline-end: var(--prism-space-2, 0.5rem);
    }
    /* An avatar is taller than a line: it spans the title and description. */
    [part='header'] ::slotted(prism-avatar) {
      grid-column: 3;
      grid-row: 1 / span 2;
      align-self: start;
      margin-inline-end: var(--prism-space-2, 0.5rem);
    }
    [part='header'] ::slotted(prism-icon),
    [part='header'] ::slotted([data-prism-card-icon]) {
      grid-column: 3;
      grid-row: 1;
      margin-inline-end: var(--prism-space-2, 0.5rem);
      /* Centre a 16px icon on the title's first line. */
      margin-block-start: calc(
        (var(--prism-font-line-height-20, 1.25rem) - 1rem) / 2
      );
    }
    [part='header'] ::slotted(prism-card-title) {
      grid-column: 4;
      grid-row: 1;
    }
    [part='header'] ::slotted(prism-card-description) {
      grid-column: 4 / 7;
      grid-row: 2;
    }
    [part='header'] ::slotted(prism-tag),
    [part='header'] ::slotted(prism-badge) {
      grid-column: 5;
      grid-row: 1;
      margin-inline-start: var(--prism-space-2, 0.5rem);
    }
    [part='header'] ::slotted(prism-card-actions) {
      grid-column: 7;
      grid-row: 1 / span 2;
      margin-inline-start: var(--prism-space-2, 0.5rem);
      /* Centre a small icon button on the title's first line (20px). The
         button's hover fill may extend into the card padding, not over text. */
      margin-block: calc(
        (
            var(--prism-font-line-height-20, 1.25rem) - var(
                --prism-control-height-sm,
                2rem
              )
          ) /
          2
      );
    }
    /* Widget range line, under the description (row 3, title column). */
    [part='range'] {
      grid-column: 4 / 7;
      grid-row: 3;
      display: flex;
      flex-wrap: wrap;
      gap: var(--prism-space-2, 0.5rem);
      align-items: baseline;
      font-family: var(--prism-font-family-sans, system-ui, sans-serif);
      font-size: var(--prism-text-supporting-font-size, 0.75rem);
      line-height: var(--prism-font-line-height-20, 1.25rem);
    }
    [part='range'][hidden] {
      display: none;
    }
    [part='content'][hidden] {
      display: none;
    }
    :host(:state(collapsed)) [part='header'] {
      margin-block-end: 0;
    }
    [part='status'] {
      display: block;
      position: absolute;
      inline-size: 1px;
      block-size: 1px;
      margin: -1px;
      padding: 0;
      overflow: hidden;
      clip-path: inset(50%);
      white-space: nowrap;
    }
    /* States stay inside the card: only the content is replaced. */
    [data-prism-card-state] {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: var(--prism-space-2, 0.5rem);
      color: var(--prism-color-text, inherit);
    }
    [data-prism-card-state] p {
      margin: 0;
    }
    [part='content'] {
      flex: 1 1 auto;
      min-inline-size: 0;
      display: flex;
      flex-direction: column;
    }
    [part='footer'] {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--prism-space-2, 0.5rem);
      margin-block-start: var(--prism-space-3, 0.75rem);
    }
    [part='footer'] ::slotted(prism-card-meta) {
      flex: 1 1 0;
      min-inline-size: 0;
    }
    [part='footer'] ::slotted(prism-card-actions) {
      margin-inline-start: auto;
    }
    /* A violation is never rendered (see card-slots.ts). */
    ::slotted([data-prism-invalid]) {
      /* stylelint-disable-next-line declaration-no-important --
         the only rule that beats author display on a slotted node */
      display: none !important;
    }
    /* Narrow: everything stacks, actions stay at the end. */
    :host(:state(narrow)) [part='footer'] {
      flex-direction: column;
      align-items: stretch;
    }
    :host(:state(narrow)) [part='footer'] ::slotted(prism-card-actions) {
      align-self: flex-end;
    }

    /* ---- Interactive cards (clickable, choice, collection) ---- */
    /* Stretched link: the title's ::after covers the card (see card-title).
       Other controls sit above that layer and keep their own click areas. */
    ::slotted(
      :is(
        a,
        button,
        input,
        select,
        textarea,
        prism-button,
        prism-icon-button,
        prism-menu,
        prism-card-actions,
        prism-card-select,
        prism-card-handle
      )
    ) {
      position: relative;
      z-index: 1;
    }
    :host([type='clickable']) [part='base'],
    :host([type='selectable'][kind='choice']) [part='base'] {
      cursor: pointer;
    }
    :host(:state(disabled)) [part='base'] {
      cursor: default;
    }
    /* Only a clickable or choice card tints on hover or press. Every other
       card keeps the shared state layer for its selected look only (a selected
       card still goes 11% to 15% on hover, as the card spec says). */
    :host(:not([type='clickable'], [type='selectable'][kind='choice']))
      [part='base'] {
      --_prism-ov-hover: transparent;
      --_prism-ov-pressed: transparent;
    }
  `,
  css`
    /* Theme document selectors cannot reach a tag in this shadow. */
    [part='range'] prism-tag::part(base) {
      --_bg: var(--_tone-low-bg);
      --_on: var(--_tone-low-fg);
      background-color: var(--_bg);
      color: var(--_on);
      outline: 2px solid transparent;
      outline-offset: var(--prism-focus-ring-offset, 2px);
    }
  `,
  stateLayer("[part='base']"),
  css`
    /* After the state layer so these beat its hover/pressed rules without
       !important. No card tint while the pointer is over a nested control. */
    :host(:not(:state(disabled))) [part='base'][data-prism-nested],
    :host(:not(:state(disabled))) [part='base'][data-prism-nested]:hover,
    :host(:not(:state(disabled))) [part='base'][data-prism-nested]:active {
      --_prism-state-overlay: transparent;
    }
    :host(:state(selected):not(:state(disabled)))
      [part='base'][data-prism-nested],
    :host(:state(selected):not(:state(disabled)))
      [part='base'][data-prism-nested]:hover,
    :host(:state(selected):not(:state(disabled)))
      [part='base'][data-prism-nested]:active {
      --_prism-state-overlay: var(--_prism-ov-selected);
    }
  `,
];
