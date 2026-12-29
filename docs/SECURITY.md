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

## Controls and evidence

| Control | Kind | Evidence and activation |
| --- | --- | --- |
| PR required, no force-push or deletion, resolved conversations | Enforced | Active ruleset 30429193 verified during the audit. It had zero bypass actors. |
| Invariant and browser tests | Enforced when CI runs on the target PR | Ruleset requires `check` and `browser`. Verify results on the PR and landed commit. |
| Secret and dependency scans | Enforced through `check` after adoption | The candidate scans Git history with redaction, checks locked dependencies, and fails on high or critical npm advisories. Verify separately that native scanning, push protection, and Dependabot alerts are enabled. |
| Independent review of the current commit | Pending platform enforcement | An independent review app must supply the required check. Bind the ruleset to that app’s identity. |
| High-risk approval receipt | Monitored after deployment | Read-only Review controls workflow on `main`. A missing, altered or stale receipt fails the run. Confirm receipt delivery privately before relying on alerts. |
| Owner approval in chat | Procedural | Record the owner’s approval and the exact commit. Approval expires when the reviewed code changes. |
| Claude deny rules and Stop hook | Local configuration present | Guard tests cover the configuration. Exercise each denial in a scratch repo under the actual tool before relying on it. |
| Source and release identity | Enforced during package build and procedural at publish | Named package guard tests, exact reviewed commit, and downloaded-asset comparison in the release workflow. |

High-risk policy is read from the base branch. Fork checks use read-only
tokens and no production secrets. A reviewer handles PR contents as untrusted
data and has no access to release credentials. Review and approval evidence
belong to distinct roles. Agents working with the owner’s GitHub credential
cannot provide either role’s independent evidence.

## Incident handling

First responder role is the Folio repository and release owner. Confirm the
responder and backup contact before the next release. Use the recovery
procedure in [OPERATIONS.md](OPERATIONS.md). Keep calculations, history,
and credential evidence in a private channel.
