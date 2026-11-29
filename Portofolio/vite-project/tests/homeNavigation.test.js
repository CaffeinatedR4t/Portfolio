import { test } from 'node:test'
import assert from 'node:assert/strict'
import { scrollPageTop } from '../src/lib/pageTransition.js'

test('HOME resets the embedded homepage scroll as well as the outer document', t => {
  const previousWindow = globalThis.window
  const previousDocument = globalThis.document
  t.after(() => {
    globalThis.window = previousWindow
    globalThis.document = previousDocument
  })
  const calls = []
  globalThis.window = { lenis: { scrollTo: () => calls.push('outer') } }
  globalThis.document = { querySelector: () => ({ contentWindow: { lenis: { scrollTo: () => calls.push('home') } } }) }
  scrollPageTop()
  assert.deepEqual(calls, ['home', 'outer'])
})
