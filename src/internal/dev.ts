/**
 * Developer warnings: one console.error per element and message, prefixed
 * with the tag name. Silent when `globalThis.PRISM_DEV` is false.
 *
 * @internal
 */

/** Set `errors` to false to silence warnings (for example in production).
 * @internal
 */
export const prismDev = { errors: true };

const seen = new WeakMap<Element, Set<string>>();

const isDev = (): boolean => {
  const flag = (globalThis as { PRISM_DEV?: boolean }).PRISM_DEV;
  if (typeof flag === 'boolean') return flag;
  return prismDev.errors;
};

/** One console.error per element and message.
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
