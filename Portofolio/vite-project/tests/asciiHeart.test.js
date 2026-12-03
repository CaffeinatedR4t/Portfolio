import { test } from 'node:test'
import assert from 'node:assert/strict'
import { renderAsciiHeart } from '../src/lib/asciiHeart.js'

test('heart frames fit the existing logo grid and rotate without adding a background', () => {
  const front = renderAsciiHeart(0)
  const side = renderAsciiHeart(Math.PI / 2)
  const rows = front.trimEnd().split('\n')
  assert.equal(front.split('\n').length, 37)
  assert.ok(front.split('\n').slice(0, 36).every(row => row.length === 90))
  assert.ok(rows.some(row => /[#%@]/.test(row)))
  assert.ok(front.startsWith(' '.repeat(90)))
  assert.notEqual(front, side)
})

test('front-facing heart fills the same visible area as the brackets', () => {
  const rows = renderAsciiHeart(0).split('\n').filter(row => row.trim())
  const left = Math.min(...rows.map(row => row.search(/\S/)))
  const right = Math.max(...rows.map(row => row.trimEnd().length))
  assert.ok(rows.length >= 28, `Heart is only ${rows.length} rows tall`)
  assert.ok(right - left >= 50, `Heart is only ${right - left} columns wide`)
  assert.ok(rows.length <= 34, 'Heart must fit without vertical cropping')
})
