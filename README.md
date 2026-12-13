# Folio

A pocket calculator for Chrome with a scrolling paper tape and 15 themes. Each result goes to the top of the tape. Click an earlier calculation to reuse its result.

![Orbit, Paradise and Mochi themes](mockups/play.png)

## Install

1. Download the [source ZIP](https://github.com/acattelan77/folio-calculator/archive/refs/heads/main.zip) and extract it, or clone this repository.
2. Open `chrome://extensions` and turn on **Developer mode**.
3. Choose **Load unpacked** and select the folder containing `manifest.json`.
4. Pin Folio from the Extensions menu.

No build step or dependencies are required. Open [mockups/index.html](mockups/index.html) locally to try every theme with sample calculations.

## Use

- Type numbers and operators or use the keypad. Both comma and period work as decimal input.
- Press **Enter** to calculate, **Backspace** to delete a digit, or **Esc** to reset the current calculation.
- Use the palette icon to change themes, the copy icon to copy a result, and the trash icon to clear the tape.

Folio evaluates operations as you enter them. For example, entering `2 + 3 × 4 =` gives 20. Results use JavaScript numbers rounded to 14 significant digits.

## Privacy

The only extension permission is `storage`. Chrome keeps the tape and unfinished calculation in session storage and the theme preference in local storage. Folio works offline and sends no analytics.

## Contributing

Load the checkout as an unpacked extension. After editing, reload Folio in `chrome://extensions`. Check keyboard and mouse input, switching themes mid-calculation, and recalling results from a long tape.

## License

[MIT](LICENSE)
