import { css } from 'lit';

/** @internal Theme look for default controls that render in a card or list
 *  shadow. Document selectors cannot reach them. */
export const shadowControlTheme = css`
  prism-button::part(base) {
    border-color: var(--_border, transparent);
    color: var(--_on);
  }
  prism-button[variant='soft'][intent='accent']::part(base) {
    --_bg: color-mix(
      in oklch,
      var(--prism-color-bg),
      var(--prism-color-accent) 8%
    );
    --_on: var(--prism-color-accent-text);
    --_bg-hover: var(--prism-color-surface-hover);
    --_bg-pressed: var(--prism-color-surface-pressed);
    --_bg-selected: var(--prism-color-surface-pressed);
  }
  @supports not (color: color-mix(in oklch, red, blue)) {
    prism-button[variant='soft'][intent='accent']::part(base) {
      --_bg: var(--prism-color-surface-hover);
    }
  }
  prism-button[variant='ghost']::part(base) {
    --_bg: transparent;
    --_on: var(--prism-color-text);
    --_bg-hover: var(--prism-color-surface-hover);
    --_bg-pressed: var(--prism-color-surface-pressed);
    --_bg-selected: var(--prism-color-surface-pressed);
    --_border: transparent;
  }
  prism-button:state(disabled)::part(base) {
    --_bg: var(--prism-color-surface);
    --_on: var(--prism-color-text-muted);
    --_border: var(--prism-color-border);
  }
  prism-button[variant='ghost']:state(disabled)::part(base) {
    --_bg: transparent;
    --_border: transparent;
  }
  prism-card-skeleton::part(line) {
    background: var(
      --prism-card-skeleton-fill,
      var(--prism-color-surface-pressed)
    );
    border-radius: var(--prism-radius-3);
    animation: prism-card-pulse 1.6s var(--prism-ease-standard) infinite;
  }
  /* Both attribute names: this lands before the later shape rename. */
  prism-card-skeleton[variant='card']::part(base),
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
    prism-card-skeleton[variant='card']::part(base),
    prism-card-skeleton[shape='card']::part(base) {
      border-color: CanvasText;
    }
  }
`;
