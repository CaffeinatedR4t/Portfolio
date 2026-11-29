import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  FLUID_MAX_VP,
  FLUID_MIN_VP,
  FLUID_REF_VP,
  fluidPx,
  fluidScale,
} from '../src/lib/fluidTokens.js'

test('reference viewport is the user 1920x1080 @ 125% CSS width', () => {
  assert.equal(FLUID_REF_VP, 1536)
  assert.equal(FLUID_MIN_VP, 360)
  assert.equal(FLUID_MAX_VP, 3840)
})

test('scale is 1 at the design width and grows through 2K 3K 4K', () => {
  assert.equal(fluidScale(1536), 1)
  assert.ok(Math.abs(fluidScale(1024) - 1024 / 1536) < 1e-9)
  assert.ok(Math.abs(fluidScale(2560) - 2560 / 1536) < 1e-9)
  assert.ok(Math.abs(fluidScale(3840) - 2.5) < 1e-9)
  assert.equal(fluidScale(5000), 2.5)
})

test('scale floors below 1K so mobile stays usable', () => {
  assert.equal(fluidScale(360), 360 / 1536)
  assert.equal(fluidScale(200), 360 / 1536)
})

test('fluidPx locks the design px at 1536 and emits a clamp for other widths', () => {
  assert.equal(fluidPx(16), 'clamp(3.75px, 1.041667vw, 40px)')
  assert.match(fluidPx(120), /^clamp\(.+px, .+vw, .+px\)$/)
  const preferred = Number(fluidPx(120).match(/,\s*([0-9.]+)vw/)[1])
  assert.ok(Math.abs(preferred * 1536 / 100 - 120) < 1e-3)
})

test('CSS tokens file locks the design reference and 4K ceiling', async () => {
  const { readFile } = await import('node:fs/promises')
  const css = await readFile(new URL('../src/styles/fluidTokens.css', import.meta.url), 'utf8')
  assert.match(css, /--fluid-ref:\s*1536/)
  assert.match(css, /--fluid-max-vp:\s*3840/)
  assert.match(css, /font-size:\s*clamp\(11px,\s*1\.041667vw,\s*40px\)/)
  assert.match(css, /--text-display:\s*clamp\([^)]*3\.125vw/)
})
