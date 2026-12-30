---
name: verify
description: Exercise the real Folio extension in a disposable Chromium profile.
---

Run `npm ci` and `npx --no-install playwright install chromium --no-shell` once.
Run `npm run verify` from the checkout. Within a few seconds a new browser
opens with the staged extension. Use fictional inputs. No account, server,
database or credentials are required.

1. Pin Folio in this profile. Close the calculator tab after opening a blank
   tab and test the toolbar popup. Try the shortcut if available.
2. Enter 2 + 3 × 4 =. Expect 20 above 5. Recall 5, use the keypad and keyboard,
   copy a fictional result and check that cancelling clear preserves the tape.
   Confirm clear and check that the current entry remains visible.
3. Switch themes during a calculation, lock one, reopen and inspect the
   extension's session state and local appearance in DevTools.
4. Detach, refocus and close the window. Reopen the popup. For UI changes
   inspect 1280 and 390 px viewports as well as the actual compact popup.
5. Check that the only permission is storage. Recheck any changed capability
   without granting extra access. Never alter your regular browser profile.
6. Quit that browser or press Ctrl+C. Confirm the command has exited and its
   browser is gone. No local server should be running.

Record results and skipped steps in the PR. Automated tests load the popup
page in a tab and exercise real extension APIs. They cannot certify OS
shortcuts, toolbar placement, clipboard contents or a published release.
