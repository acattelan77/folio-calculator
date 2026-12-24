import './build.mjs'
import { launch } from './browser.mjs'

const {context, url} = await launch({headless: false})
console.log('Temporary profile:', url)
console.log('Try the toolbar popup and detached window. Quit this browser or press Ctrl+C to finish.')
process.on('SIGINT', () => context.close())
