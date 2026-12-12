import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as hands from '../src/lib/binaryHands.js'

test('the enlarged hands stay balanced with a clear center gap and controlled wrist bleed', () => {
  assert.equal(typeof hands.getBinaryHandLayout, 'function')
  for (const [width, height] of [[1440, 360], [1920, 432], [1920, 216], [1901, 285], [800, 360], [390, 338]]) {
    const { left, right, cell } = hands.getBinaryHandLayout(width, height)
    assert.equal(left.width, right.width)
    assert.equal(left.height, right.height)
    assert.ok(left.width >= width * 0.5, 'each hand must retain the enlarged, edge-to-edge scale')
    assert.ok(left.x < 0 && right.x + right.width > width, 'wrists must extend past both viewport edges even in short, wide reveals')
    if (width > 768) assert.ok(left.x >= -width * 0.1 && right.x + right.width <= width * 1.1)
    else assert.ok(left.height >= height * 0.78, 'mobile hands fill the opening vertically, with cropped wrists')
    assert.ok(left.x + left.width < right.x, 'the reaching fingertips need a center gap')
    assert.ok(Math.abs(left.x - (width - right.x - right.width)) < 0.01)
    assert.ok(cell.width >= 4 && cell.height > cell.width)
    assert.ok(right.x + right.width - left.x >= width * 0.9, 'hands should fill the reveal width like the reference')
  }
})

test('the pose loop returns to its initial state after 20 seconds', () => {
  assert.equal(typeof hands.getBinaryHandMotion, 'function')
  assert.deepEqual(hands.getBinaryHandMotion(0), hands.getBinaryHandMotion(20000))
  assert.deepEqual(hands.getBinaryHandMotion(2500), hands.getBinaryHandMotion(22500))
  assert.equal(hands.getBinaryHandMotion(0).blend, 0)
  assert.equal(hands.getBinaryHandMotion(10000).blend, 1)
  assert.notDeepEqual(hands.getBinaryHandMotion(0), hands.getBinaryHandMotion(5000))
})

test('reduced motion holds the first hand pose without drift or glitches', () => {
  assert.equal(typeof hands.getBinaryHandMotion, 'function')
  const still = { blend: 0, reach: 0, breathe: 0, roll: 0, glitch: 0 }
  assert.deepEqual(hands.getBinaryHandMotion(0, true), still)
  assert.deepEqual(hands.getBinaryHandMotion(15000, true), still)
})
