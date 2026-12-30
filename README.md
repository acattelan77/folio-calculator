# Folio

A pocket calculator for Chrome with a scrolling paper tape and 30 themes. Each result goes to the top of the tape. Click an earlier calculation to reuse its result.

![Orbit, Paradise and Mochi themes](docs/gallery/play.png)

## Install

1. Download the Folio ZIP from the [latest release](https://github.com/acattelan77/folio-calculator/releases/latest) and extract it, or clone this repository.
2. Open `chrome://extensions` and turn on **Developer mode**.
3. Choose **Load unpacked** and select the extracted folder containing `manifest.json`. In a source checkout, select `extension/`.
4. Pin Folio from the Extensions menu.

To upgrade, replace the contents of your existing unpacked installation folder with the extracted runtime files and choose **Reload**. Keep the same path to retain the extension identity. If you loaded the repository root before the layout change, use a separate checkout for development and keep the original loading path for the unpacked files. Never overwrite a working Git checkout with a ZIP.

No build step or dependencies are required to use Folio. In a source checkout, open [docs/gallery/index.html](docs/gallery/index.html) locally to try every theme with sample calculations.

## Use

Press **Command + Shift + Y** on macOS or **Ctrl + Shift + Y** on Windows and Linux to open Folio while Chrome is active. To change the shortcut or assign it if the keys are already taken, open `chrome://extensions/shortcuts` and find Folio.

- Click the diagonal arrow to detach Folio into a movable Chrome window. The toolbar button and shortcut bring it back into focus. Close that window to return to popup mode on the next open.
- Type numbers and operators or use the keypad. Both comma and period work as decimal input.
- Press **Enter** to calculate, **Backspace** to delete a digit, or **Esc** to reset the current calculation.
- Use the palette icon to change themes, the copy icon to copy a result, and the trash icon to confirm clearing the tape.

Folio evaluates operations as you enter them. For example, entering `2 + 3 × 4 =` gives 20. Results use JavaScript numbers rounded to 14 significant digits.

## Theme gallery

Open the palette to browse all 30 previews. Choose a tile to apply that theme without losing your calculation or tape.

By default, Folio picks a different random theme each time you open the popup. Click the padlock to keep the current theme across sessions. Choosing another tile while locked makes it the new favorite. Unlock to resume shuffling on the next open.

![Visual theme picker with Arcade locked](docs/gallery/picker.png)

![Bauhaus, Kanagawa and Stardust](docs/gallery/museum.png)
![Punch, Disco and Mixtape](docs/gallery/pop.png)
![Gatsby, Noir and Lotus](docs/gallery/salon.png)
![Rally, Kaiju and Dune](docs/gallery/action.png)
![Honey, Prism and Paper](docs/gallery/curios.png)

<details>
<summary>Explore the original themes</summary>

![Ivory, Midnight and Lagoon](docs/gallery/finishes.png)
![Cherry, Grid and Club](docs/gallery/more.png)
![Material, Arcade and Orchid](docs/gallery/platforms.png)
![Terminal, Saffron and Foundry](docs/gallery/colors.png)

</details>

## Privacy

The only extension permission is `storage`. Chrome keeps the tape and unfinished calculation in session storage and the theme preference in local storage. Folio works offline and sends no analytics.

## Contributing

Development uses Node 26.10.0 and npm 11.19.1. Install with `npm ci`.
Run `npm run check` for lint, type checking, tests and a staged build.
Install Chromium once with `npx --no-install playwright install chromium --no-shell`.
After building, run `npm run test:e2e` and `npm run test:visual`.
Use `npm run verify` for an interactive temporary profile.

Start with an [Issue](https://github.com/acattelan77/folio-calculator/issues).
See [contribution rules](AGENTS.md), [design](docs/DESIGN.md),
[operations and recovery](docs/OPERATIONS.md) and [release history](CHANGELOG.md).

## License

[MIT](LICENSE)

## Packaging

Run `npm run package` to build a reproducible ZIP and SHA-256 file in
`artifacts/`. Run `npm run test:package` in a POSIX shell to exercise its
extracted contents. See [release procedures](docs/OPERATIONS.md).
