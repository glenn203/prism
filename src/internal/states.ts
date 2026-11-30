/**
 * CustomStateSet helper. Custom states are Baseline 2024, and Prism already
 * needs `popover`, so there is no try/catch fallback.
 *
 * @internal
 */

/** Turns a custom state on or off on `internals.states`.
 * @internal
 */
export const toggleState = (
  internals: ElementInternals,
  name: string,
  on: boolean,
): void => {
  if (on) internals.states.add(name);
  else internals.states.delete(name);
};
