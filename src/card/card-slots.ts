/**
 * What a Card's restricted slots accept (header, footer, and actions).
 *
 * An unapproved element is not rendered (left unassigned from the slot)
 * and one `console.error` explains why. The content slot is free.
 */

import { devError } from '../internal/dev.js';

export { devError };

/** What the card currently allows. Selectable and draggable cards turn more of these on. */
export interface CardCapabilities {
  /** A standalone task card may hold one solid footer button. */
  standalone: boolean;
  /** Selectable cards show a Checkbox or Radio at the start. */
  selectable: boolean;
  /** Draggable cards show a drag handle first. */
  draggable: boolean;
}

export interface Violation {
  element: Element;
  message: string;
  /** Hide the element (default). Order and missing-title problems only report. */
  hide?: boolean;
}

/** Children left unassigned by the last `applyViolations` pass. */
const hiddenViolations = new WeakSet<Element>();

/** @internal True when the card or actions group should not render this child. */
export function isViolationHidden(el: Element): boolean {
  return hiddenViolations.has(el);
}

export type ActionsPlacement = 'header' | 'footer' | 'content';

/** @internal Records which candidates to leave unassigned, and logs once each. */
export function applyViolations(
  candidates: Iterable<Element>,
  violations: Violation[],
): void {
  const bad = new Map<Element, Violation>();
  for (const v of violations) if (!bad.has(v.element)) bad.set(v.element, v);
  for (const el of candidates) {
    const v = bad.get(el);
    if (v && v.hide !== false) hiddenViolations.add(el);
    else hiddenViolations.delete(el);
  }
  for (const v of violations) devError(v.element, v.message);
}

/** @internal Assigns `nodes` to the named slot in `root`, if that slot exists. */
export function assignSlot(
  root: ShadowRoot | null | undefined,
  name: string,
  nodes: Array<Element | Text>,
): void {
  const slot = root?.querySelector(
    name ? `slot[name="${name}"]` : 'slot:not([name])',
  );
  if (slot instanceof HTMLSlotElement) slot.assign(...nodes);
}

/** @internal Default-slot nodes: elements with no `slot`, plus non-whitespace text. */
export function defaultSlotNodes(host: Element): Array<Element | Text> {
  return [...host.childNodes].filter((node): node is Element | Text => {
    if (node.nodeType === Node.TEXT_NODE)
      return (node.textContent ?? '').trim() !== '';
    return (
      node.nodeType === Node.ELEMENT_NODE &&
      !(node as Element).hasAttribute('slot')
    );
  });
}

const tag = (el: Element): string => el.localName;
const isIcon = (el: Element): boolean =>
  tag(el) === 'prism-icon' ||
  tag(el) === 'prism-avatar' ||
  el.hasAttribute('data-prism-card-icon'); // transitional: raw svg until Icon exists
const isStatus = (el: Element): boolean =>
  tag(el) === 'prism-tag' || tag(el) === 'prism-badge';
const isLink = (el: Element): boolean =>
  tag(el) === 'a' || tag(el) === 'prism-link';

/** Direct children of the header slot. */
export function validateHeader(
  children: Element[],
  caps: CardCapabilities,
  card: Element,
): Violation[] {
  const out: Violation[] = [];
  const count = {
    title: 0,
    desc: 0,
    icon: 0,
    status: 0,
    actions: 0,
    select: 0,
  };
  const limit = (el: Element, key: keyof typeof count, what: string) => {
    if (++count[key] > 1)
      out.push({ element: el, message: `Header takes one ${what} at most.` });
  };
  for (const el of children) {
    const t = tag(el);
    if (t === 'prism-card-title') limit(el, 'title', 'CardTitle');
    else if (t === 'prism-card-description')
      limit(el, 'desc', 'CardDescription');
    else if (isIcon(el)) limit(el, 'icon', 'icon or avatar');
    else if (isStatus(el)) limit(el, 'status', 'Tag or Badge');
    else if (t === 'prism-card-actions') limit(el, 'actions', 'actions group');
    else if (t === 'prism-card-handle') {
      if (!caps.draggable)
        out.push({
          element: el,
          message: 'A drag handle is only for draggable cards.',
        });
    } else if (t === 'prism-card-select') {
      if (!caps.selectable)
        out.push({
          element: el,
          message: 'A selection control is only for selectable cards.',
        });
      else limit(el, 'select', 'selection control');
    } else
      out.push({
        element: el,
        message: `<${t}> is not an approved header part. Use CardTitle, CardDescription, an icon or avatar, a Tag or Badge, a drag handle, a selection control or CardActions.`,
      });
  }
  if (count.title === 0)
    out.push({
      element: card,
      message: 'The header slot needs a CardTitle (the card name).',
      hide: false,
    });
  return out;
}

/** Direct children of the footer slot. */
export function validateFooter(children: Element[]): Violation[] {
  const out: Violation[] = [];
  let meta = 0;
  let actions = 0;
  for (const el of children) {
    const t = tag(el);
    if (t === 'prism-card-meta') {
      if (++meta > 1)
        out.push({ element: el, message: 'Footer takes one meta at most.' });
    } else if (t === 'prism-card-actions') {
      if (++actions > 1)
        out.push({
          element: el,
          message: 'Footer takes one actions group at most.',
        });
    } else
      out.push({
        element: el,
        message: `<${t}> is not an approved footer part. Use CardMeta and CardActions.`,
      });
  }
  return out;
}

/** Direct children of a prism-card-actions group. */
export function validateActions(
  placement: ActionsPlacement,
  children: Element[],
  caps: CardCapabilities,
): Violation[] {
  const out: Violation[] = [];
  if (placement === 'header') {
    let n = 0;
    for (const el of children) {
      const t = tag(el);
      if (t === 'prism-icon-button' || t === 'prism-menu') {
        if (++n > 2)
          out.push({
            element: el,
            message: 'Header takes two actions at most.',
          });
      } else if (t === 'prism-button')
        out.push({
          element: el,
          message:
            'Text buttons are not allowed in the header. Use ghost icon buttons or one overflow menu.',
        });
      else
        out.push({
          element: el,
          message: `<${t}> is not an approved header action.`,
        });
    }
    return out;
  }

  let n = 0;
  let solid = 0;
  const variants: string[] = [];
  for (const el of children) {
    const t = tag(el);
    if (t === 'prism-button') {
      const v = el.getAttribute('variant') ?? 'solid';
      const intent = el.getAttribute('intent') ?? 'accent';
      if (v === 'outline' || intent === 'danger') {
        out.push({
          element: el,
          message: `A ${v === 'outline' ? 'outline' : 'danger'} button is not allowed in a card ${placement === 'footer' ? 'footer' : 'button row'}. Use ghost or soft.`,
        });
        continue;
      }
      if (v === 'solid') {
        if (placement === 'content') {
          out.push({
            element: el,
            message:
              'A content-only card takes ghost and soft buttons only, no solid.',
          });
          continue;
        }
        if (!caps.standalone) {
          out.push({
            element: el,
            message:
              'A footer takes a solid button only on a standalone task card (set `standalone` on the card).',
          });
          continue;
        }
        if (++solid > 1) {
          out.push({
            element: el,
            message: 'A footer takes one solid button at most.',
          });
          continue;
        }
      }
      variants.push(v);
    } else if (isLink(el) && placement === 'footer') {
      /* a "View all" link counts as one action */
    } else {
      out.push({
        element: el,
        message: `<${t}> is not an approved ${placement === 'footer' ? 'footer' : 'button row'} action. Use prism-button.`,
      });
      continue;
    }
    if (++n > 2 && placement === 'footer')
      out.push({
        element: el,
        message: 'Footer takes two actions at most.',
      });
  }
  if (placement === 'content') {
    if (variants.length > 2)
      out.push({
        element: children[0] as Element,
        message: 'A content-only card should have two buttons at most.',
        hide: false,
      });
    const gi = variants.indexOf('ghost');
    const si = variants.indexOf('soft');
    if (gi > -1 && si > -1 && gi > si)
      out.push({
        element: children[0] as Element,
        message:
          'Put the ghost button before the soft one: soft goes on the right, ghost to its left.',
        hide: false,
      });
  }
  return out;
}
