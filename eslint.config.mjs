import js from '@eslint/js'
import globals from 'globals'

export default [
  { ignores: ['artifacts/**', 'output/**'] },
  js.configs.recommended,
  {
    files: ['**/*.mjs'],
    languageOptions: { globals: { ...globals.node, ...globals.browser, chrome: 'readonly' } }
  },
  {
    files: ['**/*.js'],
    languageOptions: {
      sourceType: 'script',
      globals: { ...globals.browser, chrome: 'readonly' }
    }
  },
  {
    files: ['extension/js/*.js'],
    ignores: ['extension/js/messages.js'],
    languageOptions: {globals: {uiText:'readonly'}}
  },
  {
    files: ['**/calculator.js'],
    languageOptions: {globals: {fresh:'readonly', format:'readonly', applyKey:'readonly'}}
  },
  {
    files: ['**/window.js'],
    languageOptions: {
      globals: { paper: 'readonly',
        preview: 'readonly', initializeAppearance: 'readonly', start: 'readonly', press: 'readonly', saveSession: 'readonly' }
    }
  }
]
