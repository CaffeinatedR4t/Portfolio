import { test } from 'node:test'
import assert from 'node:assert/strict'
import { PRELOADER_DURATION_MS, PRELOADER_FADE_MS } from '../src/lib/asciiBracketSpinner.js'

test('preloader stays on screen for 2 seconds then fades briefly', () => {
  assert.equal(PRELOADER_DURATION_MS, 2000)
  assert.ok(PRELOADER_FADE_MS > 0)
  assert.ok(PRELOADER_FADE_MS <= 500)
})
