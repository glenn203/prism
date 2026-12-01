---
'@glenn203/prism': major
---

Shared `intent` + `variant` types, consistent event names, and the removal of `prism-text-field`. There are no aliases for the old names.

Colour meaning is `intent` (`neutral` | `accent` | `info` | `success` | `warning` | `danger`). Visual weight is `variant` (`solid` | `soft` | `outline` | `ghost`). Shared types live in `src/internal/types.ts` (`Intent`, `Variant`, `Size`) and are re-exported from the package root. Events are `prism-<component>-<event>`, with `-change` for state and `-request` for work the app must do. A typed `src/events.ts` map and `emit()` helper ship with the package types; internal child-to-parent signals are private.

Property and value renames:

| Surface                            | Before                          | After                                             |
| ---------------------------------- | ------------------------------- | ------------------------------------------------- |
| Button                             | `variant="primary"` (default)   | `variant="solid"` + `intent="accent"`             |
| Button                             | `variant="secondary"`           | `variant="soft"` + `intent="accent"`              |
| Button                             | `variant="outline"`             | `variant="outline"` + `intent="neutral"`          |
| Button                             | `variant="ghost"`               | `variant="ghost"`                                 |
| Button                             | `variant="destructive"`         | `variant="soft"` + `intent="danger"`              |
| Icon button                        | (none)                          | `variant="ghost"` + `intent="neutral"` (defaults) |
| Tag                                | `tone`                          | `intent` (default `neutral`)                      |
| Tag                                | `emphasis="high"/"low"/"ghost"` | `variant="solid"/"soft"/"ghost"` (default `soft`) |
| Badge, Progress, Running indicator | `tone`                          | `intent` (default `accent`)                       |
| Message box                        | `intent="error"` (default)      | `intent="danger"`                                 |
| Card skeleton                      | `shape` (`text` / `card`)       | unchanged (already renamed in the lean card API)  |

Event renames:

| Before                              | After                                          |
| ----------------------------------- | ---------------------------------------------- |
| `prism-menu-select`                 | unchanged                                      |
| `prism-otp-complete`                | `prism-otp-input-complete`                     |
| `search` (on `prism-search-input`)  | `prism-search-input-submit` (still cancelable) |
| `prism-tag-remove`                  | `prism-tag-remove-request`                     |
| `prism-tag-select`                  | `prism-tag-selected-change`                    |
| `prism-tag-trigger`                 | unchanged                                      |
| `prism-card-open-change`            | unchanged                                      |
| `prism-card-change`                 | `prism-card-selected-change`                   |
| `prism-selection-change` on a group | `prism-card-group-selection-change`            |
| `prism-selection-change` on a list  | `prism-card-list-selection-change`             |
| `prism-card-list-page`              | `prism-card-list-page-change`                  |
| `prism-card-list-load-more`         | `prism-card-list-load-more-request`            |
| `prism-card-list-retry`             | `prism-card-list-retry-request`                |
| `prism-card-list-clear-filters`     | `prism-card-list-clear-filters-request`        |
| `prism-card-reorder`                | `prism-card-list-reorder`                      |
| `prism-card-reorder-failed`         | `prism-card-list-reorder-revert`               |

Internal events (not public API): `prism-option-change`, `prism-radio-change` and `prism-segment-change` no longer bubble; the parent listens in the capture phase. `prism-card-toggle` and `prism-card-expand` are removed in favour of direct method calls (`toggleFromControl`, `toggleOpen`). Native `input` and `change` on form controls are unchanged.

Removed: the `prism-text-field` tag, its `PrismTextField` export, the `@glenn203/prism/text-field` and `.../text-field/define` subpaths, and its docs. Use `prism-text-input`.

Token values and typography are unchanged. No public token was renamed. Component-private palette properties `--_tone-*` are now `--_intent-*`.
