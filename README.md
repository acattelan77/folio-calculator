# Folio

A pocket calculator for Chrome with a scrolling paper tape and 30 themes. Each result goes to the top of the tape. Click an earlier calculation to reuse its result.

![Orbit, Paradise and Mochi themes](mockups/play.png)

## Install

1. Download the Folio ZIP from the [latest release](https://github.com/acattelan77/folio-calculator/releases/latest) and extract it, or clone this repository.
2. Open `chrome://extensions` and turn on **Developer mode**.
3. Choose **Load unpacked** and select the folder containing `manifest.json`.
4. Pin Folio from the Extensions menu.

No build step or dependencies are required. In a source checkout, open [mockups/index.html](mockups/index.html) locally to try every theme with sample calculations.

## Use

- Type numbers and operators or use the keypad. Both comma and period work as decimal input.
- Press **Enter** to calculate, **Backspace** to delete a digit, or **Esc** to reset the current calculation.
- Use the palette icon to change themes, the copy icon to copy a result, and the trash icon to clear the tape.

Folio evaluates operations as you enter them. For example, entering `2 + 3 × 4 =` gives 20. Results use JavaScript numbers rounded to 14 significant digits.

## Theme gallery

Use the palette icon to switch themes without losing your current calculation.

![Bauhaus, Kanagawa and Stardust](mockups/museum.png)
![Punch, Disco and Mixtape](mockups/pop.png)
![Gatsby, Noir and Lotus](mockups/salon.png)
![Rally, Kaiju and Dune](mockups/action.png)
![Honey, Prism and Paper](mockups/curios.png)

<details>
<summary>Explore the original themes</summary>

![Ivory, Midnight and Lagoon](mockups/finishes.png)
![Cherry, Grid and Club](mockups/more.png)
![Material, Arcade and Orchid](mockups/platforms.png)
![Terminal, Saffron and Foundry](mockups/colors.png)

</details>

## Privacy

The only extension permission is `storage`. Chrome keeps the tape and unfinished calculation in session storage and the theme preference in local storage. Folio works offline and sends no analytics.

## Contributing

Load the checkout as an unpacked extension. After editing, reload Folio in `chrome://extensions`. Check keyboard and mouse input, switching themes mid-calculation, and recalling results from a long tape.

## License

[MIT](LICENSE)
