import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { dirname, join } from 'node:path'
import { readFileSync } from 'node:fs'
import { files, text, manifest } from '../../scripts/files.mjs'

test('manifest stays offline and requests storage only', () => {
  assert.deepEqual(Object.keys(manifest).sort(), [
    'action','commands','description','icons','manifest_version','name','permissions','version'
  ], 'Review new manifest capabilities with the owner')
  assert.equal(manifest.manifest_version, 3)
  assert.deepEqual(manifest.permissions, ['storage'])
  assert.equal(manifest.version, JSON.parse(readFileSync('package.json')).version)
  assert.equal(manifest.action.default_popup, 'index.html')
  assert(files.includes(manifest.icons[128]))
})

test('shipped assets have local references and no remote code or networking', () => {
  for (const path of files.filter(p => /\.(js|css|html|svg)$/.test(p))) {
    const source = text(path)
    assert.doesNotMatch(source, /\b(fetch|XMLHttpRequest|WebSocket|EventSource|sendBeacon|eval)\s*\(|https?:\/\/(?!www\.w3\.org\/)/i, path)
    for (const [, ref] of source.matchAll(/(?:src=|href=|@import\s+|url\()\s*["']?([^"')\s>]+)/gi)) {
      if (ref.startsWith('#') || path.endsWith('.js')) continue
      assert(files.includes(join(dirname(path), ref)), path + ' references missing asset ' + ref)
    }
  }
})

test('no local credentials or generated exports in Git', () => {
  const paths = execFileSync('git', ['ls-files', '-z'], {encoding:'utf8'}).split('\0')
  for (const path of paths) {
    assert.doesNotMatch(path, /(^|\/)(\.env(?!\.example$)|secrets\/|artifacts\/|node_modules\/)|\.(zip|pem|key)$/i,
      'Remove private or generated file from tracking: ' + path)
  }
})

test('extension style components use the shared sizes, fonts and palettes', () => {
  const literals = /#[\da-f]{3,8}\b|(?<![\w-])(?:black|white|Arial|Georgia|monospace|sans-serif|system-ui)(?![\w-])|'Courier New'|"ARS Maquette Pro"|(?<![\w.-])(?:\d+(?:\.\d+)?|\.\d+)(?:px|em|rem|vh|vw|ch)\b/i
  for (const path of files.filter(path => path.endsWith('.css'))) {
    if (path === 'css/tokens.css') continue
    const components = text(path).replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/:root\s*\{[^{}]*\}/g, '')
    for (const [, declaration] of components.matchAll(/(?:^|(?<=[{;]))\s*([\w-]+\s*:[^{};]+)(?=[;}])/gm)) {
      const value = declaration.slice(declaration.indexOf(':') + 1).replace(/var\(\s*--[\w-]+|url\([^)]*\)|path\([^)]*\)/g, '')
      assert.doesNotMatch(value, literals, path + ' · Move the value into the shared scale or the theme palette: ' + declaration)
    }
  }
})

test('extension HTML refers to the interface dictionary for prose and labels', () => {
  const html = text('index.html').replace(/<!--.*?-->/gs, '')
  const dictionary = text('js/messages.js')
  const keys = new Set([...dictionary.matchAll(/^ {2}(\w+):/gm)].map(([, key]) => key))
  for (const [, key] of html.matchAll(/data-(?:label|text)="(\w+)"/g)) {
    assert(keys.has(key), 'Add the interface text key to messages.js: ' + key)
  }
  assert.doesNotMatch(html, /\b(?:title|aria-label)="[^"]+"/, 'Use data-label and the interface dictionary')
  assert.doesNotMatch(html.replace(/<[^>]+>/gs, ''), /[A-Za-z]{2}/, 'Use data-text and the interface dictionary')
})
