---
'@glenn203/prism': minor
---

Colour tokens are now seven bases per theme (ink, bg, accent, danger, success, warning, info). Every other colour role is a color-mix of those bases. The 74 palette steps, the spectrum/refract/mist gradients, and the accent-hover and accent-active roles are removed. Hover and press use the 6%/12% state layer. Load prism/accent.css to set only the spectral accent; derived accent and focus roles follow. Status text is the solid base when that meets 4.5:1, otherwise mixed toward ink just enough to pass.
