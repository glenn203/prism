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
| Button                             | `variant="ghost"`               | `variant="ghost"` + `intent="neutral"`            |
| Button                             | `variant="destructive"`         | `variant="soft"` + `intent="danger"`              |
| Icon button                        | (none)                          | `variant="ghost"` + `intent="neutral"` (defaults) |
| Tag                                | `tone`                          | `intent` (default `neutral`)                      |
| Tag                                | `emphasis="high"/"low"/"ghost"` | `variant="solid"/"soft"/"ghost"` (default `soft`) |
| Badge, Progress, Running indicator | `tone`                          | `intent` (default `accent`)                       |
| Message box                        | `intent="error"` (default)      | `intent="danger"`                                 |
| Card skeleton                      | `shape` (`text` / `card`)       | unchanged (already renamed in the lean card API)  |

Visual changes: soft, outline and ghost now follow `intent`. Soft uses the intent's light tint for every intent (an unmatched soft no longer falls through to solid accent). Outline uses the intent's high colour for the border and its text colour for the label, except outline + neutral, which keeps the former border-strong (neutral-500) edge. Ghost uses the intent's text colour on a transparent fill. Because Button defaults to `intent="accent"`, a bare `variant="outline"` or `variant="ghost"` is now accent-coloured. Set `intent="neutral"` for the former look.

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

Internal events (not public API): `prism-option-change`, `prism-radio-change` and `prism-segment-change` no longer bubble; the parent listens in the capture phase. `prism-card-toggle` and `prism-card-expand` are removed in favour of direct method calls (`toggleFromControl`, `toggleOpen`; both `@internal`). Native `input` and `change` on form controls are unchanged.

Badge no longer exposes `effectiveTone` or `:state(tone-accent)` / `:state(tone-*)`; it keys its palette off the reflected `intent` attribute. Icon button gains public `variant` and `intent` (defaults `ghost` and `neutral`).

Removed: the `prism-text-field` tag, its `PrismTextField` export, the `@glenn203/prism/text-field` and `.../text-field/define` subpaths, and its docs. Use `prism-text-input`.

Token values and typography are unchanged. Public colour tokens were renamed so each colour has one name, matching `intent="danger"`:

| Before                             | After                                                    |
| ---------------------------------- | -------------------------------------------------------- |
| `--prism-color-error`              | removed (same values as `--prism-color-danger`)          |
| `--prism-color-error-surface`      | `--prism-color-danger-surface-subtle`                    |
| `--prism-color-error-surface-base` | `--prism-color-danger-surface-subtle-base`               |
| `--prism-color-on-error-surface`   | `--prism-color-on-danger-surface-subtle`                 |
| `--prism-color-error-status-text`  | `--prism-color-danger-status-text`                       |
| `--prism-color-error-text`         | removed (invalid labels use `--prism-color-danger-text`) |
| `--prism-focus-ring-error-color`   | `--prism-focus-ring-danger-color`                        |
| `--prism-focus-halo-error-color`   | `--prism-focus-halo-danger-color`                        |

Component-private palette properties `--_tone-*` are now `--_intent-*`.
