import test from 'node:test'
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'
import { chromium } from 'playwright'

test('offline gallery renders all 30 examples with local artwork', async t => {
  const browser = await chromium.launch({channel:'chromium'})
  t.after(() => browser.close())
  const page = await browser.newPage({offline:true})
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('requestfailed', req => errors.push(req.url()))
  await page.goto(pathToFileURL('docs/gallery/index.html').href)
  const frames = page.mainFrame().childFrames()
  assert.equal(frames.length, 30)
  for (const frame of frames) {
    await frame.waitForSelector('main button')
    assert.equal(await frame.locator('output').textContent(), '850')
    assert.equal(await frame.locator('body').getAttribute('data-theme'), new URL(frame.url()).searchParams.get('preview'))
  }
  assert.deepEqual(errors, [])
})
