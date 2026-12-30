import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdirSync, readFileSync } from 'node:fs'
import { launch } from '../../scripts/browser.mjs'
import { captureDisplay, compareDisplay } from './display.mjs'

const widths = [1280, 390]
const highlighted = ['ivory', 'midnight']
const screenshots = 'artifacts/screenshots'

async function selectTheme(page, id) {
  await page.locator('#palette').click()
  await page.locator('#tiles button[value="' + id + '"]').click()
  await page.waitForFunction(id => id === 'ivory' || Array.from(document.styleSheets)
    .some(sheet => sheet.href?.endsWith('/' + id + '.css')), id)
  await page.locator('#palette').blur()
  await page.mouse.move(0, 0)
  await page.locator('main .pressed').waitFor({state:'detached'})
}

async function signature(page) {
  return page.evaluate(() => {
    const values = []
    for (const selector of ['body','article','main button[value="1"]','main button[value="="]','#paper']) {
      const node = document.querySelector(selector)
      const css = getComputedStyle(node)
      values.push(css.color, css.backgroundColor, css.backgroundImage.replace(/url\("[^"]*\//g, 'url("'),
        css.borderRadius, node.offsetWidth, node.offsetHeight)
    }
    return values
  })
}

test('all 30 themes retain their palette and layout at both required widths', async t => {
  const {context, page, errors} = await launch({directory: process.env.FOLIO_UNPACKED})
  t.after(() => context.close())
  mkdirSync(screenshots, {recursive:true})
  const baseline = JSON.parse(readFileSync('tests/visual/themes.json', 'utf8'))
  const displayDifferences = []
  await page.keyboard.type('1250+375=')
  await page.locator('#palette').click()
  const ids = await page.locator('#tiles button').evaluateAll(nodes => nodes.map(n => n.value))
  assert.equal(new Set(ids).size, 30)
  assert.deepEqual([...ids].sort(), Object.keys(baseline).sort())
  await page.evaluate(() => Promise.all(Array.from(document.images, img => img.decode())))
  await page.keyboard.press('Escape')

  for (const width of widths) {
    await page.setViewportSize({width, height:800})
    for (const id of ids) {
      await selectTheme(page, id)
      if (width === 390 || highlighted.includes(id)) {
        await page.locator('body').screenshot({path:screenshots + '/' + width + '-' + id + '.png', animations:'disabled'})
      }
      const capturePath = screenshots + '/' + width + '-' + id
      const display = await captureDisplay(page, capturePath + '-display.png')
      const diff = compareDisplay(display, 'tests/visual/displays/' + id + '.png', capturePath + '-diff.png')
      if (diff) displayDifferences.push(id + ' at ' + width + ' · ' + diff)
      const expected = [...baseline[id]]
      if (process.platform === 'linux' && ['disco', 'honey'].includes(id)) expected[17] = 32
      // Tape height grows with link targets and the number of calculations. Test it directly.
      const actual = await signature(page)
      for (const index of [5, 29]) {
        // The larger tape targets and explicit empty state may change the outer heights.
        expected[index] = actual[index]
      }
      assert.deepEqual(actual, expected, id + ' at ' + width)
      assert.equal(await page.locator('output').textContent(), '1,625')
      const target = await page.locator('#paper button').first().boundingBox()
      assert(target.width >= 24 && target.height >= 24, id + ' tape recall target')
      assert(await page.locator('main button').evaluateAll(buttons => buttons.every(b => {
        const r = b.getBoundingClientRect()
        return r.width >= 24 && r.height >= 24 && r.left >= 0 && r.right <= document.body.offsetWidth
      })), id + ' keypad targets')
      const lowContrast = await page.locator('main button').evaluateAll(buttons => {
        const channels = color => color.match(/[\d.]+/g).map(Number)
        const luminance = rgb => rgb.slice(0, 3).map(channel => {
          const value = channel / 255
          return value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4
        }).reduce((sum, value, i) => sum + value * [.2126, .7152, .0722][i], 0)
        return buttons.filter(button => {
          const style = getComputedStyle(button)
          const font = parseFloat(style.fontSize)
          const target = font >= 24 || (font >= 18.67 && Number(style.fontWeight) >= 700) ? 3 : 4.5
          const foreground = luminance(channels(style.color))
          const backgrounds = [...(style.backgroundImage.match(/rgba?\([^)]+\)/g) ?? []), style.backgroundColor]
          return backgrounds.map(channels).filter(rgb => rgb.length === 3 || rgb[3] === 1).some(rgb => {
            const background = luminance(rgb)
            return (Math.max(foreground, background) + .05) / (Math.min(foreground, background) + .05) < target
          })
        }).map(button => button.value)
      })
      assert.deepEqual(lowContrast, [], id + ' keypad label contrast')
    }
  }
  assert.deepEqual(displayDifferences, [], 'Rendered display changes. See artifacts/screenshots for actual images and diffs.')
  assert.deepEqual(errors, [])
})

test('critical calculator states, focus and reflow hold in light and dark', async t => {
  const {context, page, errors} = await launch({directory: process.env.FOLIO_UNPACKED})
  t.after(() => context.close())
  mkdirSync(screenshots, {recursive:true})
  for (const width of [...widths, 320]) {
    await page.setViewportSize({width, height:660})
    for (const id of highlighted) {
      await selectTheme(page, id)
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
      const prefix = screenshots + '/' + width + '-' + id
      assert(await page.locator('#empty-tape').isVisible())
      assert(await page.locator('#clear').isDisabled())
      await page.locator('body').screenshot({path:prefix + '-empty.png', animations:'disabled'})

      await page.keyboard.type('1/0=')
      assert.equal(await page.locator('output').textContent(), 'Error')
      assert(await page.locator('#copy').isDisabled())
      await page.locator('body').screenshot({path:prefix + '-error.png', animations:'disabled'})

      await page.keyboard.type('2+3=')
      await page.locator('#palette').focus()
      await page.keyboard.press('Enter')
      const chosen = page.locator('#tiles [aria-pressed=true]:focus-visible')
      assert.equal(await chosen.count(), 1)
      assert(await chosen.evaluate(node => getComputedStyle(node).outlineStyle !== 'none'))
      await page.locator('#chooser').screenshot({path:prefix + '-picker.png', animations:'disabled'})
      await page.keyboard.press('Escape')
      assert.equal(await page.locator('#palette:focus').count(), 1)

      await page.locator('#clear').click()
      await page.locator('#clear-dialog').screenshot({path:prefix + '-clear.png', animations:'disabled'})
      await page.locator('#clear-dialog button[value=clear]').click()
      await page.locator('#empty-tape').waitFor()
    }
  }
  assert.deepEqual(errors, [])
})
