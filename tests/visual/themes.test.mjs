import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { launch } from '../../scripts/browser.mjs'
import { captureDisplay, compareDisplay } from './display.mjs'

test('all 30 themes retain their palette, keypad and compact layout', async t => {
  const {context, page, errors} = await launch({directory: process.env.FOLIO_UNPACKED})
  t.after(() => context.close())
  const baseline = 'tests/visual/themes.json'
  const actual = {}
  const screenshots = 'artifacts/screenshots'
  const displays = 'tests/visual/displays'
  const recording = process.argv.includes('--record')
  const differences = []
  mkdirSync(screenshots, {recursive:true})
  if (recording) mkdirSync(displays, {recursive:true})
  await page.keyboard.type('1250+375=')
  await page.locator('#palette').click()
  const ids = await page.locator('#tiles button').evaluateAll(nodes => nodes.map(n => n.value))
  assert.equal(new Set(ids).size, 30)
  await page.evaluate(() => Promise.all(Array.from(document.images, img => img.decode())))
  await page.keyboard.press('Escape')
  for (const [i,id] of ids.entries()) {
    await page.setViewportSize({width: i % 2 ? 390 : 1280, height:800})
    await page.locator('#palette').click()
    await page.locator('#tiles button[value="' + id + '"]').click()
    await page.waitForFunction(id => id === 'ivory' || Array.from(document.styleSheets)
      .some(sheet => sheet.href?.endsWith('/' + id + '.css')), id)
    // Capture resting appearance. Keyboard focus is checked separately in e2e.
    await page.locator('#palette').blur()
    await page.mouse.move(0, 0)
    await page.locator('main .pressed').waitFor({state:'detached'})
    await page.locator('body').screenshot({path:screenshots + '/' + id + '.png', animations:'disabled'})
    const display = await captureDisplay(page, screenshots + '/' + id + '-display.png')
    const expectedDisplay = displays + '/' + id + '.png'
    if (recording) writeFileSync(expectedDisplay, display)
    else {
      const diff = compareDisplay(display, expectedDisplay, screenshots + '/' + id + '-diff.png')
      if (diff) differences.push(id + ' · ' + diff)
    }
    actual[id] = await page.evaluate(() => {
      const signature = []
      for (const selector of ['body','article','main button[value="1"]','main button[value="="]','#paper']) {
        const node = document.querySelector(selector)
        const css = getComputedStyle(node)
        signature.push(css.color, css.backgroundColor, css.backgroundImage.replace(/url\("[^"]*\//g, 'url("'),
          css.borderRadius, node.offsetWidth, node.offsetHeight)
      }
      return signature
    })
    assert.equal(await page.locator('output').textContent(), '1,625')
    assert(await page.locator('main button').evaluateAll(buttons => buttons.every(b => {
      const r = b.getBoundingClientRect()
      return r.width > 0 && r.height > 0 && r.left >= 0 && r.right <= document.body.offsetWidth
    })), id)
  }
  assert.deepEqual(errors, [])
  assert.deepEqual(differences, [], 'Rendered display changes. See artifacts/screenshots for actual images and diffs.')
  if (recording) writeFileSync(baseline, JSON.stringify(actual, null, 2) + '\n')
  else {
    const expected = JSON.parse(readFileSync(baseline))
    // Linux Chromium rounds the auto-sized first digit row up by one pixel.
    if (process.platform === 'linux') {
      for (const id of ['disco', 'honey']) expected[id][17] = 32
    }
    assert.deepEqual(Object.keys(actual).sort(), Object.keys(expected).sort())
    for (const id of ids) assert.deepEqual(actual[id], expected[id], id)
  }
})
