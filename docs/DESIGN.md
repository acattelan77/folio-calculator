# Interface

Checked against the code on 2026-12-24.

The base stylesheet defines the compact 266 px popup, header, display,
four-column keypad and paper tape. Theme styles override this shared layout.
Ivory is the base. Keep the palette tile order, names, screenshots and art
aligned. A detached window can be wider. The tape grows to a scrolling limit.

Keep visible labels short and in English. Use accessible names for icons,
visible keyboard focus, and pressed states for selection and lock. Preserve
contrast across all themes. The palette receives focus and suppresses
calculator input until closed. Disable copy on Error and clear on an empty tape.

Before shipping, inspect empty, long and negative results, Error, intermediate
operands, selection, lock, scrolling and resizing. Exercise 390 px and 1280 px
viewports and the true popup. Run both browser suites. Compare screenshots
under artifacts/screenshots with the intended design. The automated baseline
checks computed colors, gradients, radii and dimensions. Review artwork and
text visually. Regenerate an intentional baseline only after inspecting it
with `node tests/visual/themes.test.mjs --record` after a fresh build.
