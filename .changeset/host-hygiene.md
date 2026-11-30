---
'@glenn203/prism': patch
---

Stop writing size, role and aria attributes onto hosts and light-DOM children. Size follows inherited context, names and roles go through ElementInternals, and live regions use output.
