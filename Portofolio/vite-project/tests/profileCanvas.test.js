import { test } from 'node:test'
import assert from 'node:assert/strict'
import { profileBracketAscii } from '../src/data/profileAscii.js'
import { profileGlyphs, projectProfileGlyph } from '../src/lib/profileCanvas.js'

test('canvas keeps every ink character from the original transparent bracket artwork', () => {
  assert.equal(profileGlyphs.length, [...profileBracketAscii].filter(glyph => glyph !== ' ' && glyph !== '\n').length)
  assert.ok(profileGlyphs.every(point => point.glyph === '@'))
})

test('software rotation returns to the original projection after a full turn', () => {
  for (const point of profileGlyphs) {
    const first = projectProfileGlyph(point)
    const final = projectProfileGlyph(point, 360)
    assert.ok(Math.abs(first.x - final.x) < 1e-8)
    assert.ok(Math.abs(first.y - final.y) < 1e-8)
    assert.ok(Math.abs(projectProfileGlyph(point, 90).x) < 1e-8)
    assert.ok(Number.isFinite(projectProfileGlyph(point, 270, 6, 1).y))
  }
})

test('opening separates the two original brackets outward without moving them vertically', () => {
  for (const side of [-1, 1]) {
    const point = profileGlyphs.find(glyph => glyph.side === side)
    const closed = projectProfileGlyph(point)
    const open = projectProfileGlyph(point, 0, 0, 1)
    assert.equal(Math.sign(open.x - closed.x), side)
    assert.equal(open.y, closed.y)
  }
})
