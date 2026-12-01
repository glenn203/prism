---
'@glenn203/prism': patch
---

Split the default theme into per-component `*.theme.css` files, assembled into `theme.css` in the same cascade order as before. Token names and values are unchanged. CSS-in-JS is now linted with Stylelint (via postcss-lit), and card `!important` rules are replaced with higher-specificity selectors or the native `hidden` attribute.
