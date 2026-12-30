# Operations

Use the pinned Node and npm versions and run `npm ci` in a clean checkout.
The fast check stages the extension under artifacts/unpacked. Browser tests
use a fresh temporary profile. Follow the verify skill for manual checks.
The gallery runs from a local file. No database or credentials are needed.

For isolated agents allow GitHub, npm and the Playwright browser download
hosts during setup. Preinstall browser system libraries on Linux. Use only
the GitHub connector unless a task needs another integration. Keep production
credentials out of the workspace. CI runs check and browser on PRs and main.

For an approved release, align the manifest, package and lockfile versions,
update the changelog and test the staged extension. Include the license
and load the extracted package in a fresh profile. Publish only after owner
authorization. Verify the downloaded ZIP against the tested files and log
the outcome in the Issue. Preserve the existing installation directory
when updating an unpacked copy.

Undo a merged change with a reviewed revert of its merge commit. For a bad
release use the last known good archive in the same installation directory.
Check state compatibility before rollback. Never rewrite a release tag.

## Reproducible releases

Run `npm run check`, `npm run package`, `npm run test:package` and
`npm run test:visual` from a clean checkout in a POSIX shell. The ZIP,
SHA-256 file and extracted verification copy are under artifacts/. The ZIP
name follows the manifest. A local candidate with an existing version is
for testing only.

After merge, the owner can dispatch **Release Folio** on main with the
numeric version. Leave Publish unchecked for a dry run. Inspect the artifact,
verify the upgrade in place in a temporary profile, and record the commit
and digest. For a new tag only, the owner can dispatch again with Publish
checked. This rebuilds from main, checks the package and creates a public
GitHub release for the verified commit. It re-downloads and compares the ZIP.
Verify the downloaded extension manually and record the result. If the
post-publication comparison fails, inspect the existing release before
taking any further action. Never overwrite an existing version.

## Incident and recovery rehearsal

The Folio release owner is the first point of contact. The named backup is
pending confirmation. Treat calculation errors, lost tape, and a mismatched
release digest as reasons to pause rollout. Record the affected version
and expected commit, reproduce with fictional data, and keep diagnostic
evidence private. GitHub Actions logs expose build and package errors.
Folio does not send user calculations or runtime telemetry.

For a release rollback, validate a previous GitHub ZIP against its published
digest. Use a disposable browser profile with a fictional calculation and a
locked theme. In the same unpacked installation directory, install the
candidate, reload it, and perform the arithmetic and detach smoke checks.
Replace its files with the previous version, reload, and confirm the same
extension ID, expected theme handling, usable keypad and a clean tape when
a new browser session starts. Session tape is deliberately ephemeral. The
release ZIP and locked theme behavior are the recovery targets. Record the
commit, archive digest, results and date, and escalate any compatibility
failure before advising users to roll back.

After merging a bad source change, open a reviewed revert of the merge commit.
After publishing a bad ZIP, pause further publication and publish a reviewed
corrective version when verified. The owner decides the user communication.
Record the cause and add the smallest regression check that would catch it.

## Review and maintenance

The read-only Review controls workflow checks `main` pushes for merged PR
and high-risk approval evidence. Its Monday schedule also checks for ruleset
drift, bypass actors and release-tag reachability. A failure is an Actions
signal. In a separate owner-managed channel, verify that a failing run
reaches the owner and that a missed schedule produces an alert. Confirm
weekly coverage of dependency alerts, missing checks, drift against the
published package and overdue findings. Keep the owner’s weekly summary
private and sanitize public Issue updates.

For the approval monitor, configure `FOLIO_APPROVAL_RECORDER` with the exact
GitHub App bot login allowed to record the owner’s decision after chat
approval. The first line of its unedited and pre-merge PR comment is
`Folio owner approval for <40-character commit SHA>`. The remaining record
quotes the approval if it can safely be public. The monitor fails if it
finds no valid receipt. The approval recorder cannot stand in for the
independent reviewer.

Set `FOLIO_INDEPENDENT_CHECK` and `FOLIO_REVIEW_APP_ID` to the required check
and GitHub App that actually reports it. Verify the review’s current-commit
semantics on a disposable PR before relying on it. Keep the reviewer’s
settings on the trusted base branch.
