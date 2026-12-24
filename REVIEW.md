# Folio review guide

Owner review required for this guide. Read the base branch version.

## Report actionable failures
- Wrong sequential results, rounding, percentage base or error recovery.
- Lost entries on reload or detach, multiple detached windows, reordered tape,
  or private calculations surviving a browser session.
- New host access, remote resources, clipboard writes without user action,
  unexpected permissions or a change to the trusted release process.
- Hidden controls, clipped digits, broken artwork, focus loss or a locked
  theme that changes on reopen.
- A release that omits an asset, changes the upgrade path without guidance,
  includes local material or disagrees with the manifest version.

## Evidence
Require a test for changed rules. Check risk against changed paths and
behavior. Inspect visual differences before accepting baseline changes.
Confirm the exact commit, actual check results and any gaps. For high risk,
give an independent reviewer only the PR and Issue links. They must leave
the branch untouched. Record their session, commit, findings and resolutions.
Escalate disagreements to the owner.

Start with a finding count. Give file, line, impact and reproduction for
each. Say when there is nothing to fix. Limit minor comments to three.
Leave formatting to the linter and skip generated artifacts.
