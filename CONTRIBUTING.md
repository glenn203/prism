# Contributing

The published package lists `engines.node` as `>=20`. For local work and CI,
use Node 22.22 or later, or Node 24 (or 26+). That matches what stylelint 18
requires, and what `.nvmrc` pins for this repo (24).

Install with `pnpm install`, then `pnpm exec playwright install chromium` if
you will run browser tests. `pnpm check` is the fast local loop (lint, format,
and token unit tests). `pnpm test` runs those token tests plus Playwright on
Chromium. `pnpm storybook` serves Storybook on port 6006. See the README for
the rest of the scripts.

Design rules (tokens, prefixes, surfaces, motion, and the card family) live in
[`DESIGN.md`](./DESIGN.md). Usage for each component is in Storybook, next to
its stories.

## File layout

Each component lives in `src/<name>/`:

- `<name>.ts` — the class
- `define.ts` — the only file that should call `customElements.define`, always
  guarded with `customElements.get`
- `<name>.test.ts`, `<name>.stories.ts`, `<name>.mdx` (usage)
- `<name>.theme.css` — default look, assembled into `src/theme/theme.css` by
  `scripts/build-theme.mjs`

Child elements sit in the same folder. Shared behaviour goes in
`src/internal/` as a mixin or a `ReactiveController`. Demo or recipe code
belongs in `showcase/` or a story, not as a recipe file under `src/`.

The public theme export is still `src/theme/theme.css`. Edit the per-component
stylesheets (and the shared files under `src/theme/`), then run
`node scripts/build-theme.mjs` or `pnpm build`. Do not hand-edit the assembled
file.

## Words and names

Code, comments, docs, stories, tokens, commits, branch names, and PR text
must not mention another design system, a company or product codename, or an
agent or bot name. Sample content is fictional and themed on light and optics.

Shipped text should not carry process markers such as `PROVISIONAL`,
`PROPOSED`, or `PENDING` in JSDoc, token `$description`s, or stories.

Tag names are `prism-<kebab-noun>`. CSS variables are `--prism-*`. Data
attributes are `data-prism-*`. Class names are `Prism<PascalNoun>` and match
the tag. Attributes are the kebab-case form of camelCase properties.

## TypeScript and Lit

Keep the existing `tsconfig` strictness (`strict`, `noImplicitOverride`,
`noUncheckedIndexedAccess`, `noUnusedLocals`, `noUnusedParameters`,
`noFallthroughCasesInSwitch`, `noImplicitReturns`). Avoid `any`, `@ts-ignore`,
and `as unknown as` outside tests. Every `eslint-disable` should give a reason
after `--`.

`@query` fields are typed `T | null`. Union types and their runtime lists
should come from one source: `const X = […] as const; type X = typeof X[number]`.
Template listeners should be method or field references, not inline arrows.
`render()` and getters must be free of side effects. Validation and
developer warnings run in `willUpdate` only when the relevant properties
change. Every listener, observer, and timer added in `connectedCallback` is
removed in `disconnectedCallback`.

## Public API and events

The host is the author's. A component must not add or overwrite `role`,
`aria-*`, `data-*`, or `tabindex` on its own host, or attributes such as
`size` or `slot` on light-DOM children. Use `ElementInternals` and context
instead. Documented exceptions: a parent that has to reassign `slot` for
native grouping (radio and segment) restores the author's value when the
child leaves; a `prism-menu-item` sets `tabIndex = -1` on its host so the
menu can roving-focus it.

A component must not insert nodes into its own light DOM. Anything it renders
lives in the shadow root, or in a slot the author fills.

Reflect only what styling or selectors need. Never reflect `value`, because
the native `value` attribute is the default value.

Form-like controls fire native-shaped `input` (bubbles, composed) and
`change` (bubbles) only for user changes, never for programmatic ones. Every
other public event is named `prism-<component>-<past-tense-verb>` or
`prism-<component>-<thing>-change`, and request-style events end in
`-request`. Public events bubble and are composed. Every public event has a
`@fires` line, a typed `detail` in `src/events.ts` (`PrismEventMap`), and an
`HTMLElementEventMap` augmentation.

## Accessibility

Use the native element when one exists. Do not put a widget role on a `div`,
`span`, or `button` when a native element does the job, and do not duplicate
an implicit role. Keyboard follows the WAI-ARIA APG pattern for the widget,
with a visible `:focus-visible` ring. Targets are at least 24×24 CSS pixels.
Form controls are form-associated through `FormAssociated` and `FormControl`.
Honour `prefers-reduced-motion` and `forced-colors`. User-visible strings
belong in `internal/messages.ts` so they can be localized.

## Styling and tokens

Components ship structure only: layout, sizing, and motion mechanics. Colour
and look live in `<name>.theme.css`, using `--prism-*` tokens through
`::part()` and `:state()`. Public custom properties are `--prism-*`; shared
internals are `--_prism-*`; component-private variables are `--_*`.

Document every `::part`, `:state()`, and non-global `--prism-*` property a
component reads with `@csspart`, `@cssstate`, and `@cssprop`. Global tokens
(`--prism-color-*`, `--prism-space-*`, and the other Foundations tokens) are
documented under Foundations, not here. Shared properties such as
`--prism-button-cursor` must be documented on every component that reads
them. `pnpm lint` runs `scripts/check-cssprop.mjs`, which fails when a
component, `src/internal`, or `src/theme` (except the assembled `theme.css`)
uses `var(--prism-*)` (or reads or writes that name) without a matching
`@cssprop` in that folder.

Do not use `!important` except for the documented reduced-motion overrides.
Animate only `transform` and `opacity`. Every element styles
`:host([hidden]) { display: none }`. Token names and typography values are
not renamed in drive-by docs changes.

## Docs and tests

Class JSDoc is a 1–3 sentence summary plus tags (`@tag`, `@slot`, `@csspart`,
`@cssprop`, `@cssstate`, `@fires`, and `@status` when useful). Narrative and
usage go in `<name>.mdx`. Implementation "why" goes in inline comments.

Story titles are sentence case and grouped by job: `Actions/`, `Forms/`,
`Feedback/`, `Data display/`. Storybook reads `custom-elements.json` through
`setCustomElementsManifest`.

`pnpm build` and `pnpm analyze` regenerate `custom-elements.json`. Commit
that file whenever it changes; `pnpm lint` fails if it drifts.

One `<name>.test.ts` per public element. Tests describe behaviour, not
implementation. Bug fixes come with a regression test. Every user-facing
change has a changeset (`pnpm changeset`).

On a pull request that waits for review, leave auto-merge off.

## Before you open a PR

- [ ] Files follow the layout above.
- [ ] The public API does not write role, ARIA, data, or tabindex attributes
      on the host, and does not insert light-DOM nodes.
- [ ] Events are named, typed, documented, and tested.
- [ ] Native-first markup and the form contract pass. Keyboard follows the
      APG pattern.
- [ ] Contrast, reduced motion, and forced colours are covered where they
      apply.
- [ ] Look lives in `<name>.theme.css`, using tokens only. Every part, state,
      and component CSS property is documented.
- [ ] `pnpm check` is green. If you touched tests, the Chromium tests for
      those files pass. The manifest is regenerated and committed with no
      drift.
- [ ] Storybook includes a usage page and builds (`pnpm build-storybook`).
- [ ] A changeset is included when the published package is affected.
- [ ] Auto-merge is off on any PR that waits for review.
