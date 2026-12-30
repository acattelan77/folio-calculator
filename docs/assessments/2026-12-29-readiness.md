# Folio readiness assessment · 2026-12-29

**Decision for the next release · DO NOT SHIP.** The current public release is
`v1.9.0`, tag commit `04a9b2088e2e02083ecc4d7abc05bca29ff65c96`. The branch
containing this report is a candidate based on the stacked release work at
`1747c1ca0344ed96b648b0fa8dcb90905020905d`. Tier T2 is provisional. The owner
still needs to confirm the profile and tier.

| Area | Result and evidence |
| --- | --- |
| Published baseline | PASS for package identity. The public ZIP’s SHA-256 matched GitHub’s digest, and all 88 packaged files matched the tag byte for byte. |
| Core calculator and usability | Candidate passed local loopback Chromium checks for arithmetic, tape confirmation, a synthetic storage read failure, and reflow for 30 themes at 320, 390, and 1280 px. This run used the actual packaged UI assets on loopback. |
| Required CI and independent review | GAP on the audited `main`. Its GitHub rules require `check` and `browser`, but their first PR and main runs need evidence. The required provider-bound independent review check has yet to be verified. |
| Controls and delivery | GAP until the owner’s approval recorder, private alert delivery, and the repository’s scanning settings are verified. The branch includes read-only checks and monitoring. |
| Extension behavior and recovery | UNKNOWN for an owner-observed toolbar and release recovery drill. The local browser policy blocks unpacked extensions. Use the disposable-profile browser tests on GitHub and rehearse the candidate update and rollback using the operations guide. |
| Scale and data | UNKNOWN expected adoption. A database restore and server capacity tests are inapplicable to this offline Chrome extension. |

The intended next release changes tape clearing, keyboard visibility, and
storage-failure feedback. Hold publication until required checks and a
current independent review pass, the owner approves the exact commit, and
the owner verifies the downloaded package and rollback path. Use the prior
verified release ZIP if the candidate produces incorrect arithmetic,
unexpected persistence, or a broken upgrade. The release owner is first
responder. Confirm the backup contact during the rehearsal.
