---
'@glenn203/prism': patch
---

Stop writing follow-up host and child attributes from #84: Badge exposes its effective tone as `:state(tone-*)` instead of `data-prism-tone`; card lists drive reorder visuals as `:state(grabbable)`, `:state(dragging)` and `:state(flash)`; unapproved card-slot children are left unassigned rather than marked `data-prism-invalid`. Form controls reflect `name` only when it is non-empty, and buttons no longer reflect `type`. Menu items still set `tabIndex = -1` on the host, documented as the roving-focus exception to the host-attribute rule.
