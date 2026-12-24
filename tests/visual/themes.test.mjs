import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { launch } from '../../scripts/browser.mjs'

test('all 30 themes retain their palette, keypad and compact layout', async t => {
  const {context, page, errors} = await launch()
  t.after(() => context.close())
  const baseline = 'tests/visual/themes.json'
  const actual = {}
  mkdirSync('artifacts/screenshots', {recursive:true})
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
    await page.locator('body').screenshot({path:'artifacts/screenshots/' + id + '.png', animations:'disabled'})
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
  if (process.argv.includes('--record')) writeFileSync(baseline, JSON.stringify(actual, null, 2) + '\n')
  else assert.deepEqual(actual, JSON.parse(readFileSync(baseline)))
})
