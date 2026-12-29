import { readdirSync, readFileSync, lstatSync } from 'node:fs'
import { join } from 'node:path'
import assert from 'node:assert/strict'

export const root = 'extension'
export const text = path => readFileSync(join(root, path), 'utf8')
export const manifest = JSON.parse(text('manifest.json'))
export const files = [
  'LICENSE', 'manifest.json', 'index.html', 'js/engine.js', 'js/calculator.js', 'js/window.js',
  'js/themes.js', 'js/messages.js', 'css/style.css', 'css/tokens.css', 'icon.png',
  ...assets('themes', /^[a-z]+\.(css|svg)$/),
  ...assets('previews', /^[a-z]+\.png$/)
].sort()

function assets(dir, pattern) {
  assert(lstatSync(join(root, dir)).isDirectory(), dir)
  return readdirSync(join(root, dir)).filter(name => pattern.test(name)).map(name => dir + '/' + name)
}
