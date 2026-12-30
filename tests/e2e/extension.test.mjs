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
  const dialog = popup.locator('#clear-dialog')
  await popup.locator('#clear').click()
  assert.equal(await dialog.locator('button:focus').getAttribute('value'), 'cancel')
  await popup.keyboard.press('Escape')
  assert.equal(await popup.locator('#paper button').count(), 24)
  assert.equal(await output(popup), '27.5')
  await popup.locator('#clear').click()
  await dialog.getByRole('button', {name:'Clear tape'}).click()
  await popup.locator('#paper button').first().waitFor({state:'detached'})
  assert.equal(await popup.locator('#paper button').count(), 0)
  assert(await popup.locator('#empty-tape').isVisible())
  assert.equal(await popup.evaluate(() => document.activeElement?.id), 'paper')
  assert.equal(await output(popup), '27.5')
  assert.deepEqual(errors, [])
})

test('storage read errors leave the saved tape intact and keep the keypad usable', async t => {
  const {context, page, errors} = await launch({directory: process.env.FOLIO_UNPACKED})
  t.after(() => context.close())
  await page.keyboard.type('2+3=')
  await page.waitForFunction(async () => (await chrome.storage.session.get('state')).state?.entry === '5')

  await page.addInitScript(() => {
    const read = chrome.storage.session.get.bind(chrome.storage.session)
    window.__readTestTape = () => read('state')
    let failRead
    window.__failTestRead = () => failRead(new Error('Synthetic read failure'))
    chrome.storage.session.get = () => new Promise((resolve, reject) => { failRead=reject })
  })
  await page.reload()
  await page.waitForFunction(() => document.querySelector('main').getAttribute('aria-busy') === 'true')
  assert.equal(await page.locator('#session-status').innerText(), 'Loading calculator…')
  await page.evaluate(() => window.__failTestRead())
  await page.waitForSelector('main button')
  assert.match(await page.locator('#session-status').innerText(), /Could not load the tape/)
  await page.keyboard.type('7+2=')
  assert.equal(await page.locator('output').innerText(), '9')
  const persisted = await page.evaluate(() => window.__readTestTape())
  assert.equal(persisted.state.entry, '5')
  assert.deepEqual(errors, [])
})

test('browser restart clears the tape and preserves the locked theme', async t => {
  const {mkdtemp, rm} = await import('node:fs/promises')
  const {tmpdir} = await import('node:os')
  const {join} = await import('node:path')
  const profile = await mkdtemp(join(tmpdir(), 'folio-restart-'))
  let active
  t.after(async () => {
    await active?.context.close()
    await rm(profile, {recursive:true, force:true})
  })

  active = await launch({profile, directory:process.env.FOLIO_UNPACKED})
  const {page} = active
  await page.locator('#palette').click()
  await page.locator('#tiles button[value="midnight"]').click()
  await page.locator('#lock').click()
  await page.keyboard.type('2+3=')
  await page.waitForFunction(async () => {
    const theme = await chrome.storage.local.get(['appearance', 'themeLocked'])
    const tape = await chrome.storage.session.get('state')
    return theme.appearance === 'midnight' && theme.themeLocked === true && tape.state?.entry === '5'
  })
  await active.context.close()
  active = await launch({profile, directory:process.env.FOLIO_UNPACKED})
  assert.equal(await active.page.locator('output').innerText(), '0')
  assert.equal(await active.page.locator('#paper button').count(), 0)
  assert.equal(await active.page.locator('body').getAttribute('data-theme'), 'midnight')
  assert.equal(await active.page.locator('#lock').getAttribute('aria-pressed'), 'true')
  assert.deepEqual(active.errors, [])
})
