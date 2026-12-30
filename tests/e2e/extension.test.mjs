import test from 'node:test'
import assert from 'node:assert/strict'
import { launch } from '../../scripts/browser.mjs'

test('keyboard, tape, theme persistence and detached window use real extension APIs', async t => {
  const {context, page, url, errors} = await launch({directory: process.env.FOLIO_UNPACKED})
  t.after(() => context.close())
  const output = p => p.locator('output').innerText()
  const theme = () => page.locator('body').getAttribute('data-theme')
  const original = await theme()
  await page.reload()
  await page.waitForSelector('main button')
  assert.notEqual(await theme(), original)
  await page.keyboard.type('2,5+3')
  await page.keyboard.press('Enter')
  assert.equal(await output(page), '5.5')
  await page.keyboard.type('2+3*4=')
  assert.equal(await output(page), '20')
  const rows = page.locator('#paper button')
  assert.deepEqual(await rows.locator('b').allTextContents(), ['= 20', '= 5', '= 5.5'])
  await rows.last().click()
  assert.equal(await output(page), '5.5')
  await page.locator('button[value="+"]').click()
  await page.locator('#palette').click()
  assert.equal(await page.locator('#tiles button').count(), 30)
  assert.equal(await page.locator('#tiles button:focus').count(), 1)
  await page.keyboard.type('88')
  await page.locator('button[value="orbit"]').click()
  await page.locator('#lock').click()
  await page.reload()
  await page.waitForSelector('main button')
  assert.equal(await theme(), 'orbit')
  assert.equal(await rows.count(), 3)
  await page.keyboard.type('2=')
  assert.equal(await output(page), '7.5')

  await page.locator('#lock').click()
  assert.equal(await page.locator('#lock').getAttribute('aria-pressed'), 'false')
  await page.waitForFunction(async () => {
    const saved = await chrome.storage.local.get(['appearance', 'themeLocked'])
    return saved.appearance === 'orbit' && saved.themeLocked === false
  })
  const [popup] = await Promise.all([context.waitForEvent('page'), page.locator('#detach').click()])
  await popup.waitForURL(url + '?detached')
  await popup.waitForSelector('main button')
  assert.equal(await output(popup), '7.5')
  assert.equal(await popup.locator('body').getAttribute('data-theme'), 'orbit')
  assert.equal(await popup.locator('#lock').getAttribute('aria-pressed'), 'false')
  assert.equal(await popup.evaluate(async () => (await chrome.windows.getCurrent()).type), 'popup')

  const [other, normalWindow] = await Promise.all([
    context.waitForEvent('page', {timeout:8000}),
    popup.evaluate(() => chrome.windows.create({url:'about:blank', type:'normal', focused:true}))
  ])
  // Keep the normal window open when the Folio tab closes so that closing
  // the tab cannot itself return focus to the detached window.
  await popup.evaluate(windowId => chrome.tabs.create({windowId, url:'about:blank', active:false}), normalWindow.id)
  await popup.waitForFunction(async () => !(await chrome.windows.getCurrent()).focused)
  const closed = other.waitForEvent('close', {timeout:8000})
  await other.goto(url, {waitUntil:'commit'})
  await closed
  await popup.waitForFunction(async () => (await chrome.windows.getCurrent()).focused)
  assert.equal(context.pages().filter(p => p.url() === url + '?detached').length, 1)
  await popup.keyboard.type('+1='.repeat(20))
  assert.equal(await popup.locator('#paper button').count(), 24)
  assert(await popup.locator('#paper').evaluate(p => p.scrollHeight > p.clientHeight))
  await popup.locator('#clear').click()
  assert.equal(await popup.locator('#paper button').count(), 0)
  assert.equal(await output(popup), '27.5')
  assert.deepEqual(errors, [])
})
