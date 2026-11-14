import { test } from 'node:test'
import assert from 'node:assert/strict'
import { getHeroFrame, interpolateGlyph, getTitleRows } from '../src/lib/asciiHero.js'

test('greeting enters over two seconds, then stays fully formed for three seconds', () => {
  assert.deepEqual(getHeroFrame(0), { title: 'greeting', progress: 0 })
  assert.deepEqual(getHeroFrame(1000), { title: 'greeting', progress: 0.75 })
  assert.deepEqual(getHeroFrame(2000), { title: 'greeting', progress: 1 })
  assert.deepEqual(getHeroFrame(4999), { title: 'greeting', progress: 1 })
})

test('exit retraces the entrance in reverse without switching titles midway', () => {
  assert.deepEqual(getHeroFrame(6000), { title: 'greeting', progress: 0.75 })
  assert.deepEqual(getHeroFrame(5000), getHeroFrame(2000))
  assert.deepEqual(getHeroFrame(5500), getHeroFrame(1500))
  assert.deepEqual(getHeroFrame(6000), getHeroFrame(1000))
  assert.deepEqual(getHeroFrame(6500), getHeroFrame(500))
})

test('name enters only after the greeting clears and remains indefinitely', () => {
  assert.deepEqual(getHeroFrame(7000), { title: 'name', progress: 0 })
  assert.deepEqual(getHeroFrame(8000), { title: 'name', progress: 0.75 })
  assert.deepEqual(getHeroFrame(9000), { title: 'name', progress: 1 })
  assert.deepEqual(getHeroFrame(120000), { title: 'name', progress: 1 })
})

test('glyph interpolation restores the moving background at zero progress', () => {
  assert.equal(interpolateGlyph('/', 'H', 0), '/')
  assert.equal(interpolateGlyph('/', 'H', 1), 'H')
  assert.equal(interpolateGlyph('A', 'E', 0.5), 'C')
})

test('reduced motion immediately displays the final name', () => {
  assert.deepEqual(getHeroFrame(0, true), { title: 'name', progress: 1 })
})

test('mobile name uses three complete centered ASCII words', () => {
  const desktop = getTitleRows('name', false)
  const mobile = getTitleRows('name', true)
  assert.equal(desktop.length, 4)
  assert.equal(mobile.length, 14)
  assert.equal(new Set(mobile.map(row => row.length)).size, 1)
  assert.ok(mobile[0].length < desktop[0].length)
  assert.equal(getTitleRows('greeting', true).length, 4)
})
