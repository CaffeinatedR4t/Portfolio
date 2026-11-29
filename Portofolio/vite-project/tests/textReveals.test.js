import { test } from 'node:test'
import assert from 'node:assert/strict'
import { groupMeasuredLines, getMaskedLineProgress, getDitherFrame } from '../src/lib/textReveals.js'

test('measured lines preserve words and punctuation across responsive wraps', () => {
  const text = "I'm Jeremy Joseph Pohar. I build secure apps."
  const words = [...text.matchAll(/\S+/g)].map((match, index) => ({
    start: match.index, end: match.index + match[0].length,
    top: index < 3 ? 0 : index < 6 ? 24 : 48,
  }))
  const lines = groupMeasuredLines(text, words)
  assert.deepEqual(lines, ["I'm Jeremy Joseph", 'Pohar. I build', 'secure apps.'])
  assert.equal(lines.join(' '), text)
})

test('masked lines enter in order and reverse cleanly with scroll', () => {
  for (let i = 0; i < 4; i++) {
    assert.equal(getMaskedLineProgress(0, i, 4), 0)
    assert.equal(getMaskedLineProgress(1, i, 4), 1)
  }
  assert.ok(getMaskedLineProgress(0.5, 0, 4) > getMaskedLineProgress(0.5, 3, 4))
})

test('dither resolves left to right, preserves spaces, and ends with exact text', () => {
  const halfway = getDitherFrame('ABOUT WORKS', 650)
  assert.equal(halfway[5].glyph, ' ')
  assert.equal(halfway[0].settled, true)
  assert.equal(halfway.at(-1).settled, false)
  assert.ok(getDitherFrame('ABOUT', 0).every(cell => !cell.settled))
  const final = getDitherFrame('ABOUT WORKS', 1200)
  assert.equal(final.map(cell => cell.glyph).join(''), 'ABOUT WORKS')
  assert.ok(final.every(cell => cell.settled))
  assert.notDeepEqual(getDitherFrame('ABOUT', 50), getDitherFrame('ABOUT', 100))
})
