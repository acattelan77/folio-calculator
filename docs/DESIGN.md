# Interface

Folio is a compact calculator with a paper tape. The four-column keypad, result,
and tape retain their order across themes. Ivory is the base treatment and
Midnight is the dark reference. The popup targets a 266 px width. The detached
window can be wider. Crowding should be resolved in favour of legible digits,
reachable controls, and an unobstructed tape.

## Tokens and copy

Shared physical sizes and font families live in `extension/css/tokens.css`.
Each theme defines its palette at the top of its stylesheet and uses the
shared size scale for fonts, spacing, radii, and shadows. Prefer the
existing sizes for common spacing and controls. The minimum target is 24 px.
Result and formula text adapt to the amount of content and are limited by
the scale in the shared tokens.

Keep the visual hierarchy of case, screen, keypad, equals action and paper
when changing colour. Keep press and hover motion brief. The interface
communicates selected, error, and disabled states through text, symbols,
or accessible attributes as well as colour. SVG illustrations supply artwork.

Extension-screen strings live in `extension/js/messages.js`. Use direct labels
such as “Clear tape” and describe what to do when something fails. Theme
names and keypad symbols are part of the design. Keep the picker thumbnails,
theme names, order, and artwork aligned.

## Verification

- Exercise empty, long and negative results, division error, storage loading
  and failure, selection, lock, scrolling, and both outcomes of clear tape.
- Test the real popup and detached window. Check 1280 and 390 CSS px in Ivory
  and Midnight, and check reflow at 320 CSS px.
- Confirm a visible keyboard focus, a 24 px minimum target, and text and
  controls against the guide’s contrast thresholds. Check a theme’s
  illustration backgrounds visually.
- Run the browser and visual suites. Compare screenshots under
  `artifacts/screenshots` before accepting an intentional baseline change.
