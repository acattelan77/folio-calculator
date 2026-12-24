import { readdirSync, readFileSync, lstatSync } from 'node:fs'
import { join } from 'node:path'
import assert from 'node:assert/strict'

export const root = '.'
export const text = path => readFileSync(join(root, path), 'utf8')
export const manifest = JSON.parse(text('manifest.json'))
export const files = [
  'LICENSE', 'manifest.json', 'index.html', 'calculator.js', 'window.js',
  'themes.js', 'style.css', 'icon.png',
  ...assets('mockups', /^[a-z]+\.(css|svg)$/),
  ...assets('previews', /^[a-z]+\.png$/)
].sort()

function assets(dir, pattern) {
  assert(lstatSync(join(root, dir)).isDirectory(), dir)
  return readdirSync(join(root, dir)).filter(name => pattern.test(name)).map(name => dir + '/' + name)
}
