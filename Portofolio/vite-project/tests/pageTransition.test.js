import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  PAGE_TRANSITION_COVER_MS,
  PAGE_TRANSITION_HOLD_MS,
  PAGE_TRANSITION_REVEAL_MS,
} from '../src/lib/pageTransition.js'

test('page transition holds the centered ascii for 2 seconds between cover and reveal', () => {
  assert.equal(PAGE_TRANSITION_HOLD_MS, 2000)
  assert.ok(PAGE_TRANSITION_COVER_MS > 0)
  assert.ok(PAGE_TRANSITION_REVEAL_MS > 0)
})
