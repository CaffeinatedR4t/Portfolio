import { test } from 'node:test'
import assert from 'node:assert/strict'
import { getSpinnerAngle, setSpinnerSpeed, registerLogoClick } from '../src/lib/asciiBracketSpinner.js'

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
  let t = 10_000
  for (let i = 0; i < 5; i++) assert.equal(registerLogoClick(t += 300), false)
  assert.equal(registerLogoClick(t += 300), true)

  for (let i = 0; i < 3; i++) registerLogoClick(t += 300)
  t += 2000
  for (let i = 0; i < 5; i++) assert.equal(registerLogoClick(t += 300), false)
  assert.equal(registerLogoClick(t += 300), true)
})
