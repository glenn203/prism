---
'@glenn203/prism': minor
---

The support floor is now Chrome or Edge 144, Firefox 147, and Safari 26.3. Gradients always interpolate in oklch, menus and selects always use CSS anchor positioning (the JS fallback helpers are gone; popups still clamp to the viewport), and the switch always uses `linear()` easing. Storybook drops the Font toolbar (Inter stays the token default) and the Polish toolbar is motion on or off only. The squircle / `corner-shape` polish effect and its tokens are removed. Disabled non-button controls fade with `--prism-opacity-disabled` (0.5) once on the host or one wrapper part, instead of muting inner colours. A disabled checkbox or radio inside a disabled card is not faded twice. Buttons and icon buttons are unchanged.
