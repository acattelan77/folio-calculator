import { chromium } from 'playwright'
import { resolve } from 'node:path'
import assert from 'node:assert/strict'

export async function launch({headless = true, profile = '', directory = 'artifacts/unpacked'} = {}) {
  const path = resolve(directory)
  const context = await chromium.launchPersistentContext(profile, {
    channel: 'chromium', headless, viewport: null,
    args: ['--disable-extensions-except=' + path, '--load-extension=' + path]
  })
  context.setDefaultTimeout(8000)
  try {
    const errors = []
    context.on('page', p => p.on('pageerror', error => errors.push(error.message)))
    await context.route(/^https?:/, route => {
      errors.push('Unexpected request to ' + route.request().url())
      return route.abort()
    })
    const manager = context.pages()[0]
    await manager.goto('chrome://extensions')
    const item = manager.locator('extensions-item').filter({hasText: 'Folio'})
    const id = await item.getAttribute('id')
    assert.match(id, /^[a-p]{32}$/)
    const url = 'chrome-extension://' + id + '/index.html'
    const page = await context.newPage()
    await page.goto(url)
    await page.waitForSelector('main button')
    await manager.close()
    return {context, page, url, errors}
  } catch (error) {
    await context.close()
    throw error
  }
}
