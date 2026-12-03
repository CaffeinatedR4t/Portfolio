import { test } from 'node:test'
import assert from 'node:assert/strict'
import { getSpinnerAngle, setSpinnerSpeed, registerLogoClick, resetSpinnerEasterEgg, getLogoAppearance, morphAsciiFrames, renderAsciiBrackets, getLogoColorRuns } from '../src/lib/asciiBracketSpinner.js'

const TAU = Math.PI * 2
const close = (a, b) => Math.abs(((a - b) % TAU + TAU) % TAU) < 1e-9 || Math.abs(((a - b) % TAU + TAU) % TAU - TAU) < 1e-9

test('2x speed doubles the spin rate without jumping the current angle', () => {
  setSpinnerSpeed(1, 0)
  const normalStep = getSpinnerAngle(500) - getSpinnerAngle(0)
  const before = getSpinnerAngle(1000)
  setSpinnerSpeed(2, 1000)
  assert.ok(close(getSpinnerAngle(1000), before))
  const fastStep = getSpinnerAngle(1500) - getSpinnerAngle(1000)
  assert.ok(Math.abs(fastStep - normalStep * 2) < 1e-9)
  setSpinnerSpeed(1, 2000)
})

test('six logo clicks in a row trigger the easter egg; a pause restarts the count', () => {
  resetSpinnerEasterEgg()
  let t = 10_000
  for (let i = 0; i < 5; i++) assert.equal(registerLogoClick(t += 300), false)
  assert.equal(registerLogoClick(t += 300), true)

  resetSpinnerEasterEgg()
  for (let i = 0; i < 3; i++) registerLogoClick(t += 300)
  t += 2000
  for (let i = 0; i < 5; i++) assert.equal(registerLogoClick(t += 300), false)
  assert.equal(registerLogoClick(t += 300), true)
})

test('six or more clicks reveal the heart without accelerating or restarting its transition', () => {
  resetSpinnerEasterEgg()
  setSpinnerSpeed(1, 0)
  for (let i = 0; i < 5; i++) registerLogoClick(i * 100)
  assert.equal(getLogoAppearance(499).shape, 'brackets')
  registerLogoClick(500)
  assert.deepEqual(getLogoAppearance(500), { shape: 'contract', progress: 0 })
  assert.equal(getLogoAppearance(1099).shape, 'contract')
  assert.deepEqual(getLogoAppearance(1100), { shape: 'morph', progress: 0 })
  assert.ok(getLogoAppearance(1500).progress > 0)
  registerLogoClick(900)
  assert.deepEqual(getLogoAppearance(2500), { shape: 'heart', progress: 1 })
  assert.ok(Math.abs((getSpinnerAngle(1500) - getSpinnerAngle(1000)) - 0.45) < 1e-9)
  assert.deepEqual(getLogoAppearance(600, true), { shape: 'heart', progress: 1 })
  resetSpinnerEasterEgg()
  assert.deepEqual(getLogoAppearance(1500), { shape: 'brackets', progress: 0 })
})

test('contracted brackets occupy only the center before the heart starts forming', () => {
  const rows = renderAsciiBrackets(0, 0.2).split('\n')
  const occupied = rows.flatMap((row, y) => [...row].flatMap((glyph, x) => glyph.trim() ? [{ x, y }] : []))
  assert.ok(occupied.length > 0)
  assert.ok(occupied.every(({ x, y }) => x >= 38 && x <= 52 && y >= 14 && y <= 22))
})

test('purple infection spreads from the center to the edges while preserving the ASCII', () => {
  const text = ('@'.repeat(90) + '\n').repeat(36)
  const runs = getLogoColorRuns(text, 0.4)
  const colors = runs.flatMap(run => [...run.text].map(() => run.purple))
  assert.equal(colors[18 * 91 + 45], true)
  assert.equal(colors[0], false)
  assert.equal(runs.map(run => run.text).join(''), text)
  assert.ok(getLogoColorRuns(text, 0).every(run => !run.purple))
  assert.ok(getLogoColorRuns(text, 1).every(run => run.purple))
})

test('logo morph forms the next ASCII through hero glyph interpolation without losing rows', () => {
  assert.equal(morphAsciiFrames('AA\n  \n', 'EE\n@@\n', 0), 'AA\n  \n')
  assert.equal(morphAsciiFrames('AA\n  \n', 'EE\n@@\n', 1), 'EE\n@@\n')
  assert.equal(morphAsciiFrames('AA\n  \n', 'EE\n@@\n', 0.5), 'CC\n00\n')
})
