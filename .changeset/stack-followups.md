---
'@glenn203/prism': patch
---

Outline + neutral buttons use the border-strong edge again, which is the former outline look and holds 3:1 contrast. Message box keeps an unknown `placement` or `intent` on the host and falls back to the default look; the developer warning names the default, not danger by name. CSS fallbacks for `color-mix()`, `linear()` easing, and the `oklch()` hex `@supports` tier are dropped: those features are in the support floor (Safari 17.4, Chrome 125, Firefox 126). `linear-gradient(in oklch)` interpolation stays behind `@supports`, with a plain gradient first, because it needs Firefox 127. Unused `--_bg-hover`, `--_bg-pressed`, and `--_bg-selected` theme assignments, which only fed the `color-mix()` fallback path, are removed.
