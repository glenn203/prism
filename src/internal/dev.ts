/**
 * Developer warnings: one console.error per element and message, prefixed
 * with the tag name. Off unless `globalThis.PRISM_DEV === true`, so
 * production builds stay silent. Storybook, the test harness and the
 * showcase dev server turn it on.
 *
 * @internal
 */

declare global {
  /** Set to `true` before Prism loads to log developer warnings. */
  var PRISM_DEV: boolean | undefined;
}

const seen = new WeakMap<Element, Set<string>>();

/** True when developer warnings are on.
 * @internal
 */
export const isDev = (): boolean => globalThis.PRISM_DEV === true;

/** One console.error per element and message, only when `isDev()`.
 * @internal
 */
export function devError(element: Element, message: string): void {
  if (!isDev()) return;
  let set = seen.get(element);
  if (!set) seen.set(element, (set = new Set()));
  if (set.has(message)) return;
  set.add(message);
  console.error(`[${element.localName}] ${message}`, element);
}
