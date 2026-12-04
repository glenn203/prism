# Prism

Headless web components for the Prism design system, built with [Lit](https://lit.dev).

Prism gives you behavior and nothing about how it looks. Each component handles
keyboard and focus, ARIA, and form participation, and is built on the native
element it stands for. You bring the design.

## Philosophy

- **Behavior is built in.** Keyboard support, focus, ARIA wiring and form
  participation work out of the box.
- **No visual opinions.** Components ship only the structural CSS they need to
  work. No colors, sizes, fonts or spacing.
- **Style from outside.** Reach inside with `::part()`, react to `:state()`,
  and tune the few structural knobs with CSS custom properties.
- **Many small components.** Each component does one job. Shared logic lives
  in private internals, never in one component that does everything.
- **Works anywhere.** Standard custom elements, usable from plain HTML or any
  framework.

## Browser support

Prism uses CustomStateSet (`:state()`) and `element.checkVisibility()`, which
need Chrome or Edge 144, Firefox 147, or Safari 26.3 and later.

## Install

The package is not on npm yet. Install it from git, and add the `lit` peer:

```bash
pnpm add lit @glenn203/prism@github:glenn203/prism
```

## Usage

Register the components you use. Class files have no side effects; the
`define` entry points register the tags.

```js
import '@glenn203/prism/button/define';
import '@glenn203/prism/text-input/define';
// or everything at once: import '@glenn203/prism/define';
```

```html
<form>
  <prism-text-input label="Email" name="email" type="email" required>
    <span slot="description">We only use this for receipts.</span>
    <span slot="error">Enter an email address.</span>
  </prism-text-input>
  <prism-button type="submit">Save</prism-button>
</form>
```

```css
prism-button::part(base) {
  padding: 0.5rem 1rem;
  border: 1px solid currentcolor;
}

prism-button:state(disabled)::part(base) {
  opacity: 0.5;
}

prism-text-input:state(invalid)::part(input) {
  border-color: red;
}
```

Developer warnings (a missing `label`, a part in the wrong slot) are off by
default, so production builds stay silent. Turn them on while you build by
setting `globalThis.PRISM_DEV = true` before Prism loads:

```html
<script>
  globalThis.PRISM_DEV = true;
</script>
```

To register under your own tag, import the class and define it yourself:

```js
import { PrismButton } from '@glenn203/prism/button';
customElements.define('lumen-button', class extends PrismButton {});
```

## Components

Register a tag with the matching `define` subpath (for example
`@glenn203/prism/button/define`), or import `@glenn203/prism/define` for all of
them. Class files have no side effects.

| Component         | Tag                       | Purpose                                                                 | Import                              |
| ----------------- | ------------------------- | ----------------------------------------------------------------------- | ----------------------------------- |
| Avatar            | `prism-avatar`            | A picture or initials for a person or thing.                            | `@glenn203/prism/avatar`            |
| Badge             | `prism-badge`             | A small count on another control.                                       | `@glenn203/prism/badge`             |
| Button            | `prism-button`            | A button on a native `<button>`, with form participation.               | `@glenn203/prism/button`            |
| Card              | `prism-card`              | A self-contained item with its own surface, header, content and footer. | `@glenn203/prism/card`              |
| Checkbox          | `prism-checkbox`          | A yes or no choice saved with a form, or a way to pick items in a list. | `@glenn203/prism/checkbox`          |
| Description list  | `prism-description-list`  | A list of term and description pairs.                                   | `@glenn203/prism/description-list`  |
| Divider           | `prism-divider`           | A thin rule that separates content, with an optional label.             | `@glenn203/prism/divider`           |
| Icon button       | `prism-icon-button`       | A square, icon-only button with a required accessible name.             | `@glenn203/prism/icon-button`       |
| Menu              | `prism-menu`              | A menu button with a popup of actions.                                  | `@glenn203/prism/menu`              |
| Message box       | `prism-message-box`       | A short text box that tucks against a neighbor, or stands on its own.   | `@glenn203/prism/message-box`       |
| OTP input         | `prism-otp-input`         | A one-time code field, drawn as boxes over one real input.              | `@glenn203/prism/otp-input`         |
| Password input    | `prism-password-input`    | A password field with a show/hide toggle.                               | `@glenn203/prism/password-input`    |
| Progress          | `prism-progress`          | A labelled bar that shows how far something has got.                    | `@glenn203/prism/progress`          |
| Radio             | `prism-radio`             | One choice in a `prism-radio-group`.                                    | `@glenn203/prism/radio`             |
| Running indicator | `prism-running-indicator` | A compact status that shows a job is running.                           | `@glenn203/prism/running-indicator` |
| Search input      | `prism-search-input`      | A search field with a clear button.                                     | `@glenn203/prism/search-input`      |
| Segmented control | `prism-segmented-control` | A row of mutually exclusive choices with a sliding indicator.           | `@glenn203/prism/segmented-control` |
| Select            | `prism-select`            | A labelled single-value select with a popup list.                       | `@glenn203/prism/select`            |
| Skeleton          | `prism-skeleton`          | A placeholder block shown while content loads.                          | `@glenn203/prism/skeleton`          |
| Spinner           | `prism-spinner`           | An indeterminate loading indicator with a status label.                 | `@glenn203/prism/spinner`           |
| Switch            | `prism-switch`            | An on/off switch that takes effect immediately.                         | `@glenn203/prism/switch`            |
| Tag               | `prism-tag`               | A short label for a category, keyword or property.                      | `@glenn203/prism/tag`               |
| Tag group         | `prism-tag-group`         | A labelled list of tags, with keyboard movement and removal messages.   | `@glenn203/prism/tag-group`         |
| Text area         | `prism-text-area`         | A labelled multi-line text field.                                       | `@glenn203/prism/text-area`         |
| Text input        | `prism-text-input`        | A labelled single-line text field (text, email, url or tel).            | `@glenn203/prism/text-input`        |

The full API is in `custom-elements.json`.

## Contributing

Coding conventions are in [CONTRIBUTING.md](./CONTRIBUTING.md).
Design rules are in [DESIGN.md](./DESIGN.md).

Requires Node 20+ and pnpm.

```bash
pnpm install
pnpm exec playwright install chromium
```

| Script                 | What it does                                                    |
| ---------------------- | --------------------------------------------------------------- |
| `pnpm build`           | Compiles `src/` to `dist/` with `tsc`                           |
| `pnpm analyze`         | Writes `custom-elements.json`                                   |
| `pnpm lint`            | ESLint, stylelint, prefix check, types                          |
| `pnpm format`          | Prettier                                                        |
| `pnpm check`           | Lint, Prettier, and the token unit tests (the CI lint job)      |
| `pnpm test`            | Playwright Chromium tests                                       |
| `pnpm storybook`       | Storybook on port 6006                                          |
| `pnpm build-storybook` | Static Storybook in `storybook-static/`                         |
| `pnpm showcase`        | Theme showcase on port 4177                                     |
| `pnpm build-showcase`  | Static showcase in `showcase-static/`                           |
| `pnpm build-pages`     | Storybook at the root, showcase in `storybook-static/showcase/` |
| `pnpm changeset`       | Records a change for the next release                           |

Testing has three tiers. `pnpm check` is the fast local loop: the same lint, format, and token tests as the CI lint job. On a pull request, Chromium tests follow what changed: docs or showcase-only changes skip the browser suite (the showcase still builds); a change in one component folder runs that folder's tests; shared tokens, theme, or config run the full four-shard Chromium suite. Pushes to `main` always run the full Chromium suite. Firefox and WebKit run nightly and on demand, not after every push to `main`. A newer push on the same branch cancels an in-progress CI run, including on `main`.

The Storybook toolbar can switch Theme (light and dark) and Polish (motion on or off). Inter is the default. Tokens and text styles do not change. Stories are the neutral reference; polish is off until you turn it on.

On GitHub Pages, Storybook stays at the site root ([glenn203.github.io/prism](https://glenn203.github.io/prism/)) and the theme showcase is at [`/showcase`](https://glenn203.github.io/prism/showcase/). The showcase uses the built package, loads tokens, `theme.css`, `accent.css` and polish, and has a switcher for a neutral default vs the spectral accent, light and dark, and polish on or off.

Add a changeset with every change that affects the published package.

## License

[Apache-2.0](./LICENSE) © 2026 Chuck Bolton
