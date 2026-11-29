import { test } from 'node:test'
import assert from 'node:assert/strict'
import { clipCrtControl } from '../src/lib/crtControls.js'

const viewport = { left: 0, top: 0, right: 1280, bottom: 620 }
const button = { left: 251, top: 361, right: 320, bottom: 394 }

test('a collapsed certificate panel creates no CRT exclusion even when its button has dimensions', () => {
  assert.equal(clipCrtControl(button, [{ left: 244, top: 262, right: 244, bottom: 442 }], viewport), null)
})

test('button padding cannot extend outside its expanded certificate panel', () => {
  const panel = { left: 244, top: 262, right: 444, bottom: 442 }
  assert.deepEqual(clipCrtControl(button, [panel], viewport), { x: 244, y: 349, width: 88, height: 57 })
})

test('partial expansion and horizontal scrolling clip exclusions to the visible area', () => {
  const openingPanel = { left: 244, top: 262, right: 260, bottom: 442 }
  assert.deepEqual(clipCrtControl(button, [openingPanel], viewport), { x: 244, y: 349, width: 16, height: 57 })
  assert.equal(clipCrtControl({ ...button, left: 1300, right: 1369 }, [], viewport), null)
})
