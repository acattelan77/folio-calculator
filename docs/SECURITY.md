# Security and privacy

Checked against the code on 2026-12-24.

Protect calculations, clipboard integrity, the installed extension, release
archives and the owner's GitHub identity. The extension runs offline. Treat
saved state and incoming messages as untrusted. Render calculation text as
text. Keep theme selection constrained to the shipped list.

| Actor | Capability | Boundary |
| --- | --- | --- |
| Browser user | Calculate, recall, clear, choose and copy | Own extension UI and explicit copy gesture |
| Extension | Session tape and unfinished calculation, local theme and lock | Manifest V3 storage permission and extension-scoped storage |
| Gallery | Show fictional calculations, resize matching frames | Local preview mode and matching frame source |
| Contributor | Propose code | Review, read-only CI and main branch rules |
| Owner | Approve sensitive changes and publish | GitHub account and code ownership |

Threats include accidental persistence, new network access, malicious PRs,
compromised development dependencies and accidental distribution of local
files. Keep credentials and real data out of the repository, builds, tests
and logs. No application secrets are needed. Only the owner may authorize
secret changes. Use minimal CI permissions, pinned actions, a frozen lockfile
and disposable browser profiles. Never run untrusted PR code with write
access or secrets.

High-risk paths are listed in .github/CODEOWNERS. These include agent rules,
workflows, tooling, manifest and scripts handling calculations, storage or
windows. Treat new access, sending and release capabilities as high risk
even before adding the corresponding path.

## Accepted risks

No dated risk acceptances are recorded. Record only explicit owner decisions
with a date and rationale. Storage and clipboard contents may be visible to
other people using the same browser profile or device.
