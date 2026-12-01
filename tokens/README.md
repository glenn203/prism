# Prism tokens

Source: `prism.tokens.json` (W3C DTCG). Build: `pnpm tokens` →
`src/tokens/tokens.css` (exported as `prism/tokens.css`) and
`prism.tokens.resolved.json` (exported as `prism/tokens.json`, every value in px per density mode, for design files and agents). Never edit generated files.

## Naming rules

- Every CSS variable starts with `--prism-` and mirrors the token path: `control.height.md` → `--prism-control-height-md`.
- **One primitive:** `--prism-unit` = 4px (0.25rem, so it scales with user font size). Everything else is a multiple of it.
- **Numbers mean something.** `space-N` = N × 4px. `font-size-N` and `font-line-height-N` = N px. An agent can read the value from the name with no lookup table.
- **Sizes that aren't numbers are ordered:** `sm` < `md` < `lg` (control heights). Radius uses value-in-name (`radius-5` = 5px).
- **Text roles** (`text-supporting-*`, `text-large-*`, `text-body-*`, `text-label-*`, `text-heading-1-*`, `text-code-*` …) bundle size, line height, weight and family. Components should use roles; reach for the numeric scales only when no role fits.
- All line heights, spacing and control heights are multiples of 4px. Exceptions: `border-width` (1px) and the focus ring (2px offset, 3px ring, 0.5px blur); radii use their own odd-pixel ramp. Font sizes 14 and 18 sit on 2px steps; their line heights stay on 4px.
- Borders are drawn inside control heights (`box-sizing: border-box`).

## Density

Three modes: `compact`, `default`, `comfortable`. Set on any element; `default` also applies on `:root`.

```html
<main data-prism-density="comfortable">
  <table data-prism-density="compact">
    …
  </table>
</main>
```

Density only changes unit counts (leading 4/5/6, block padding 1/2/3, inline padding 2/3/4, small control height 6/8/10). `space-*` stays fixed.

| Control height | compact | default | comfortable |
| -------------- | ------- | ------- | ----------- |
| sm             | 24      | 32      | 40          |
| md             | 24      | 36      | 48          |
| lg             | 32      | 44      | 56          |

`md` = body leading + block padding × 2, and `lg` adds one more padding unit on each side. `sm` is set directly per mode (6/8/10 units), so it stays on the 4px grid and never drops below 24px (WCAG 2.2 target size). Compact `sm` equals compact `md`.

## Color

Seven bases per theme: `ink`, `bg`, `accent`, `danger`, `success`, `warning`, `info`. Every other colour role is a `color-mix` of those bases, so overriding a base on a subtree updates the roles that depend on it. Defaults keep accent on ink, so the everyday look is near black and white. Colour is reserved for meaning (error, success, warning, info, and focus). The spectral accent is an opt-in layer: load `prism/accent.css` after the tokens (and the theme, if you use it); it sets only `--prism-color-accent`. Hover and press on accent surfaces use the shared 6%/12% state layer, not separate accent-hover or accent-active tokens. All values are OKLCH; opaque mixes use `color-mix(in srgb, …)` so hue does not spin, and washes use `color-mix(in oklch, …, transparent)`.

**Display P3.** Status bases that leave sRGB are declared gamut-mapped in the base stylesheet (same lightness and hue, less chroma), then in full in `@media (color-gamut: p3)`. Derived roles follow the base in effect. The resolved JSON marks those colours `"gamut": "p3"` and always carries the sRGB `hex`.

**Roles.** Use role tokens, never a literal. `color-ink`, `-bg`, `-text`, `-text-muted`, `-surface`, `-surface-hover`, `-surface-pressed`, `-border`, `-border-strong`, `-border-popup`, `-accent` (ink by default; spectral when `accent.css` is loaded), `-on-accent`, `-accent-text`, `-accent-surface`, `-focus-ring`, `-focus-border` (the focused field's border; the 50% ring and 12% halo follow it), the tone families `-info`, `-success`, `-warning`, `-danger` (each with `-text` and `-surface`), `-neutral` and `-neutral-surface`, `-on-solid` (text on solid tone fills), `-lift` (near-white, mixed into a progress fill's left end), `-track-shadow` (the progress track's inset edge), the message-box danger fill (`-danger-surface-subtle`, `-on-danger-surface-subtle`, `-danger-status-text`), and the MessageBox info fill (`-message-box-tint`). Status text is the solid base when that meets 4.5:1 on its tint; otherwise it is mixed toward ink just enough to pass.

**Dark theme.** Light is the default. Set `data-prism-theme="dark"` on any element, or `data-prism-theme="auto"` to follow `prefers-color-scheme`. Every role and everything built from one (focus halo, elevation) is re-declared in that scope; the resolved JSON lists them under `themes.dark`. In dark the solid fills lighten and their text switches to ink. Shadow is ink in light and true black in dark.

**Contrast.** `test/tokens.test.mjs` measures every text, border, focus and fill pair in both themes, on the sRGB fallback and on the full Display P3 values (text 4.5:1, borders, focus and fills 3:1), plus every state-layer overlay. See Foundations / Color in Storybook.

## Radius

Odd-pixel ramp, value in the name: `radius-1, -3, -5, -7, -9, -11`, plus `radius-none` and `radius-full`. Radii are exempt from the 4px grid. Controls use `radius-5`.

## Focus and motion

`focus-ring-offset` (1px), `focus-ring-width` (2px), `focus-ring-blur` (0.5px), `focus-halo-width` (1px) and `focus-halo` (the focus colour at 12%); total reach is 4px, so fields use `space-1` (4px) label→control and `space-2` (8px) control→description, and the attached MessageBox tucks under the control by the field radius, with 12px of visible padding; `motion-duration-fast` (160ms), `motion-ease-out`. The theme grows a 2px box-shadow ring in on `:focus-visible` (inputs on `:focus`) and keeps a transparent outline for forced-colors mode. With `prefers-reduced-motion: reduce` the ring appears instantly.

## Elevation (shared foundation)

Three semantic levels, defined once in `prism.tokens.json` and emitted as
`--prism-elevation-*` box-shadow values. Any raised surface uses them: select
menus, popovers, dialogs, toasts, field status boxes. Components never
hard-code shadows; the theme applies these tokens through `::part()`.
Names are semantic: `default`, `hover` and `urgent` (not numeric `1/2/3`).

| Token                       | Use                                                    | Built from                                |
| --------------------------- | ------------------------------------------------------ | ----------------------------------------- |
| `--prism-elevation-default` | Resting raised surface (open menu, popover)            | color-shadow at 6% + 12%                  |
| `--prism-elevation-hover`   | RESERVED, unused (option hover is a flat surface tint) | color-shadow at 8% + 16%, tighter         |
| `--prism-elevation-urgent`  | Error-urgent (MessageBox)                              | color-shadow-urgent (danger) at 12% + 24% |

Related: `--prism-color-danger-surface-subtle` is the flat fill for a danger MessageBox
(text field and select, no shadow). Info uses `--prism-color-message-box-tint`
(a 6% ink wash) and `--prism-color-text-muted`. Neither intent draws a
border.
`--prism-motion-duration-medium` (200ms) drives the menu slide-down and error
reveal. Both animations are disabled under `prefers-reduced-motion`.

## Theme

`prism/theme.css` is an opt-in look built only on `::part()`, `:state()` and these tokens. Fonts (Inter, JetBrains Mono) are referenced by name and not bundled; load them in your app.
