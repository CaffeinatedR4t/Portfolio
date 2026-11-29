import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  buildEllipseLUT,
  getConstellationLayout,
  getEllipsePoint,
  scrambleText,
  toConstellationWorks,
} from '../src/lib/workConstellation.js'
import { projects } from '../src/data/projects.js'

test('layout matches cipher.tv: tilted ellipse, smaller on mobile', () => {
  assert.deepEqual(getConstellationLayout(false), { rx: 0.58, ry: 0.32, tilt: Math.PI / 7, planeHeight: 0.21 })
  assert.deepEqual(getConstellationLayout(true), { rx: 0.43, ry: 0.23, tilt: Math.PI / 6, planeHeight: 0.17 })
})

test('ellipse points are spaced by arc length and wrap around', () => {
  const { rx, ry, tilt } = getConstellationLayout(false)
  const lut = buildEllipseLUT(rx, ry, tilt)
  const start = getEllipsePoint(lut, 0)
  const wrapped = getEllipsePoint(lut, 1)
  const negative = getEllipsePoint(lut, -0.25)
  const threeQuarter = getEllipsePoint(lut, 0.75)
  assert.ok(Math.abs(start.x - wrapped.x) < 1e-9 && Math.abs(start.y - wrapped.y) < 1e-9)
  assert.ok(Math.abs(negative.x - threeQuarter.x) < 1e-9 && Math.abs(negative.y - threeQuarter.y) < 1e-9)
  // Angle 0 sits on the tilted major axis.
  assert.ok(Math.abs(start.x - rx * Math.cos(tilt)) < 1e-9)
  assert.ok(Math.abs(start.y - rx * Math.sin(tilt)) < 1e-9)

  // Equal small t steps cover equal path length, on the flat and the curved parts alike.
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)
  const step = t => dist(getEllipsePoint(lut, t), getEllipsePoint(lut, t + 0.005))
  const flat = step(0.25)
  const curved = step(0)
  assert.ok(Math.abs(flat - curved) / flat < 0.02)
})

test('scrambling a word into itself flickers every letter then lands on the word', t => {
  t.mock.timers.enable({ apis: ['setTimeout'] })
  const frames = []
  scrambleText('WORK', 'WORK', text => frames.push(text))
  t.mock.timers.tick(1000)
  assert.equal(frames.length, 8)
  assert.ok(frames.some(frame => /[ɔıdɥǝɹ]/.test(frame)))
  assert.equal(frames.at(-1), 'WORK')
})

test('every project becomes an orbit item with a 3-digit index and its route', () => {
  const items = toConstellationWorks(projects)
  assert.equal(items.length, projects.length)
  assert.deepEqual(items[0], {
    src: projects[0].image,
    title: projects[0].title,
    index: '001',
    path: projects[0].path,
  })
  assert.equal(items[8].index, '009')
})
