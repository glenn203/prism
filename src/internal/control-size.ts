import type { Size } from './types.js';

/** Size a button, icon button or menu inherits from its surroundings.
 *
 * A card exposes a small context for icon buttons and menus through
 * `--_prism-control-size` / `--_prism-context-control-height`. Footer and
 * content action rows expose a separate button context through
 * `--_prism-button-size` / `--_prism-button-context-height`, so a text button
 * in the card body stays medium. Author-set `size` always wins.
 *
 * @internal
 */

export type ControlSize = Size;

const SIZES = new Set<string>(['sm', 'md', 'lg']);

/** The surrounding context from a custom property, if it is a known size.
 *
 * @internal
 */
export const inheritedSize = (
  el: Element,
  property = '--_prism-control-size',
): ControlSize | undefined => {
  const v = getComputedStyle(el).getPropertyValue(property).trim();
  return SIZES.has(v) ? (v as ControlSize) : undefined;
};

/** Author-set `size`, else the button-row context, else medium.
 *
 * @internal
 */
export const usedSize = (el: Element & { size?: ControlSize }): ControlSize =>
  el.size ?? inheritedSize(el, '--_prism-button-size') ?? 'md';
