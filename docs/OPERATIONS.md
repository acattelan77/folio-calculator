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
