---
'@glenn203/prism': minor
---

Stop writing size, role and aria attributes onto hosts and light-DOM children. Size follows inherited context, names and roles go through ElementInternals, and live regions use output.

This is a minor change: `size` on Button, Icon button and Menu now defaults to undefined and is not reflected, so selectors like `prism-button[size="md"]` no longer match a default control, and the `data-prism-floating` / `data-prism-adorned` host hooks are removed in favour of `:state(floating)` and `:state(adorned)`.
