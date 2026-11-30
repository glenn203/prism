/** @internal */
/** Narrow breakpoint: about 280px or less. */
export const CARD_NARROW_PX = 280;

export const CARD_TYPES = [
  'default',
  'borderless',
  'clickable',
  'selectable',
  'collapsible',
] as const;
export type CardType = (typeof CARD_TYPES)[number];

/** Collapsible cards nest at most two levels deep. */
export const COLLAPSIBLE_MAX_DEPTH = 2;
