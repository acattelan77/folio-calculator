import { readFileSync, writeFileSync } from 'node:fs'
import pixelmatch from 'pixelmatch'
import pngjs from 'pngjs'

const { PNG } = pngjs

export async function captureDisplay(page, path) {
  const display = page.locator('article')
  await display.evaluate(async node => {
    const backgrounds = getComputedStyle(node).backgroundImage.matchAll(/url\("([^"]+)"\)/g)
    for (const [, url] of backgrounds) {
      const image = new Image()
      image.src = url
      await image.decode()
    }
  })
  return display.screenshot({
    path,
    animations: 'disabled',
    scale: 'css',
    // Isolate the artwork and case from platform text rasterization.
    style: 'article > * { visibility: hidden !important }'
  })
}

export function compareDisplay(actualBytes, baselinePath, diffPath) {
  const actual = PNG.sync.read(actualBytes)
  const expected = PNG.sync.read(readFileSync(baselinePath))
  const {width, height} = actual
  if (width !== expected.width || height !== expected.height) {
    return `display dimensions changed from ${expected.width}×${expected.height} to ${width}×${height}`
  }
  const difference = new PNG({width, height})
  const changed = pixelmatch(expected.data, actual.data, difference.data, width, height, {threshold:0.1})
  const ratio = changed / (width * height)
  // Allow minor differences between browser builds without hiding artwork changes.
  if (ratio > 0.005) {
    writeFileSync(diffPath, PNG.sync.write(difference))
    return `${(ratio * 100).toFixed(2)}% of display pixels changed`
  }
}
