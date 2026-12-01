/** @internal */
/** PROPOSED (page: "about 280px or less †"): the narrow breakpoint. */
export const CARD_NARROW_PX = 280;

export const CARD_TYPES = [
  'default',
  'borderless',
  'clickable',
  'selectable',
  'widget',
  'collapsible',
] as const;
export type CardType = (typeof CARD_TYPES)[number];

/** Page-level time range contract: set this on the Toolbar or the page. */
export const TIME_RANGE_ATTR = 'data-prism-time-range';
/** Collapsible cards nest at most two levels deep (card spec). */
export const COLLAPSIBLE_MAX_DEPTH = 2;
