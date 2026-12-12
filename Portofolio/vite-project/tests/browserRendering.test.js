import { test } from 'node:test'
import assert from 'node:assert/strict'
import { needsDirectRendering } from '../src/lib/browserRendering.js'
import { TRANSITION_GRID } from '../src/lib/asciiTransitionCanvas.js'

test('all iOS browser shells and Safari use the direct profile renderer', () => {
  for (const ua of [
    'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Version/18.0 Mobile Safari/604.1',
    'Mozilla/5.0 (iPhone) AppleWebKit/605.1.15 CriOS/130.0 Mobile Safari/604.1',
    'Mozilla/5.0 (iPad) AppleWebKit/605.1.15 Chrome/130.0 Safari/604.1',
    'Mozilla/5.0 (Macintosh) AppleWebKit/605.1.15 Version/18.0 Safari/605.1.15',
  ]) assert.equal(needsDirectRendering(ua), true)
  for (const ua of [
    'Mozilla/5.0 (Windows NT 10.0) AppleWebKit/537.36 Chrome/130.0 Safari/537.36',
    'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/130.0 Safari/537.36',
    'Mozilla/5.0 Firefox/130.0',
  ]) assert.equal(needsDirectRendering(ua), false)
})

test('transition grid has an explicit 3:2 aspect independent of font metrics', () => {
  assert.equal(TRANSITION_GRID.columns, 90)
  assert.equal(TRANSITION_GRID.rows, 36)
  assert.equal(TRANSITION_GRID.columns * TRANSITION_GRID.cellWidth /
    (TRANSITION_GRID.rows * TRANSITION_GRID.cellHeight), 1.5)
})
