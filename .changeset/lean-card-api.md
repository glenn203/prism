---
'@glenn203/prism': major
---

Lean Card, Tag and Badge APIs. There are no aliases for the removed names.

Breaking changes:

- Remove `prism-card` `type="widget"`. Dashboard widgets, metrics and time-range patterns live in showcase recipes built on a plain card.
- Remove `range`, the page `data-prism-time-range` contract (`TIME_RANGE_ATTR`), the injected Overridden tag, `:state(range-overridden)`, `effectiveRange`, `rangeOverridden`, `prism-card-range` and `prism-card-change-range`.
- Replace card `state` / `state-message` and the injected Retry, empty and loading copy (`prism-card-retry`, the status output) with `busy` (skeleton and `aria-busy`) plus an author-filled `slot="state"`. CardList still has list-level `state`, `state-message` and Retry.
- Unapproved header and footer children still render; the library only logs a dev error. They are no longer left unassigned (and therefore hidden).
- Remove `prism-card-metric` from the package. A metric layout is a showcase recipe, not a library element.
- Rename `prism-card-skeleton` `variant` to `shape` (`text` or `card`).
- Remove Tag `job` and the `TagJob` type. Colour and weight stay `tone` and `emphasis`.
- Badge is count-only: `count`, `max`, `show-zero` and an optional `tone`. Remove `job`, `status`, `BadgeStatus`, the icon slot and the status dot.
