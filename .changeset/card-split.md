---
'@glenn203/prism': patch
---

Split the Card and CardList modules into controllers and render default states, flags, the selection bar and the pager in the shadow root instead of injecting them into the light DOM. Author-filled slots still replace those defaults. No public props, events or methods changed.
