import { test } from 'node:test'
import assert from 'node:assert/strict'
import { getWorkScene } from '../src/lib/works.js'
import * as workMotion from '../src/lib/works.js'

test('the whole stack exits with EcoSort while retaining the stepped card positions', () => {
  assert.equal(typeof workMotion.getWorkExitOffset, 'function')
  const exit = workMotion.getWorkExitOffset
  const top = 1000
  const stride = 714
  const count = 4
  const step = 20
  const lastTop = 3 * step
  const start = top + 3 * stride - lastTop

  assert.equal(exit(start - 200, top, stride, count, lastTop), 0)
  assert.equal(exit(start, top, stride, count, lastTop), 0)
  for (const distance of [40, 180, 500, 180, 40]) {
    const y = exit(start + distance, top, stride, count, lastTop)
    const cardTops = [0, 1, 2, 3].map(index => index * step + y)
    assert.equal(y, -distance)
    assert.deepEqual(cardTops.slice(1).map((value, index) => value - cardTops[index]), [20, 20, 20])
    assert.equal(cardTops[3], lastTop - distance, 'earlier cards must travel with the final card')
  }
  assert.equal(exit(start - 1, top, stride, count, lastTop), 0, 'reverse scrolling restores the original stack')
})

test('normal-flow and reduced-motion layouts do not translate the stack', () => {
  assert.equal(typeof workMotion.getWorkExitOffset, 'function')
  assert.equal(workMotion.getWorkExitOffset(5000, 1000, 714, 4, 60, true), 0)
})

test('reference motion starts when the incoming target reaches half the viewport and holds between targets', () => {
  assert.equal(typeof workMotion.getWorkProgress, 'function')
  const boxes = [{ top: 1000, height: 637 }, { top: 1854, height: 637 }, { top: 2708, height: 637 }]
  const progress = scroll => workMotion.getWorkProgress(scroll, boxes, 0, 714)
  assert.equal(progress(1497), 0)
  assert.equal(progress(1497 + 637 / 2), 0.5)
  assert.equal(progress(2134), 1)
  assert.equal(progress(2300), 1)
  assert.equal(progress(2351 + 637), 2)
})

test('the final card holds through the measured trailing spacer before the shared exit', () => {
  assert.equal(workMotion.getWorkExitOffset(4000, 1000, 854, 4, 60, false, 657), 0)
  assert.equal(workMotion.getWorkExitOffset(4259, 1000, 854, 4, 60, false, 657), -100)
})

test('project names appear only while the project stack occupies the viewport', () => {
  assert.equal(getWorkScene(0, 1000, 500, 4, 900, 2040).visible, false)
  assert.equal(getWorkScene(500, 1000, 500, 4, 900, 2040).visible, true)
  assert.equal(getWorkScene(4000, 1000, 500, 4, 900, 2040).visible, false)
})

test('the name advances with each incoming panel and reverses with scrolling', () => {
  assert.equal(getWorkScene(700, 1000, 500, 4, 900, 2040).activeIndex, 0)
  assert.equal(getWorkScene(1200, 1000, 500, 4, 900, 2040).activeIndex, 1)
  assert.equal(getWorkScene(1800, 1000, 500, 4, 900, 2040).activeIndex, 2)
  assert.equal(getWorkScene(2400, 1000, 500, 4, 900, 2040).activeIndex, 3)
  assert.equal(getWorkScene(1200, 1000, 500, 4, 900, 2040).activeIndex, 1)
})

test('the bottom project name stays on the last work and clears once All Works enters', () => {
  assert.equal(getWorkScene(1800, 1000, 500, 4, 900, 2040, 3088).visible, true)
  assert.equal(getWorkScene(1800, 1000, 500, 4, 900, 2040, 3088).activeIndex, 2)
  // EcoSort (last work) still shows its title while All Works is below the fold.
  assert.equal(getWorkScene(2180, 1000, 500, 4, 900, 2040, 3088).activeIndex, 3)
  assert.equal(getWorkScene(2180, 1000, 500, 4, 900, 2040, 3088).visible, true)
  // All Works inside the viewport → name clears with the WORKS heading.
  assert.equal(getWorkScene(2300, 1000, 500, 4, 900, 2040, 3088).visible, false)
  assert.equal(getWorkScene(3000, 1000, 500, 4, 900, 2040, 3088).visible, false)
  assert.equal(getWorkScene(1200, 1000, 500, 4, 900, 2040, 3088).visible, true)
})

test('the sticky WORKS heading clears once All Works enters the viewport', () => {
  // Mid-stack: All Works is still below the fold → heading stays.
  assert.equal(getWorkScene(1800, 1000, 500, 4, 900, 2040, 3088).headingVisible, true)
  // All Works just at the bottom edge of the viewport → still showing.
  assert.equal(getWorkScene(2188, 1000, 500, 4, 900, 2040, 3088).headingVisible, true)
  // All Works inside the viewport → WORKS heading must not overflow on top.
  assert.equal(getWorkScene(2300, 1000, 500, 4, 900, 2040, 3088).headingVisible, false)
  assert.equal(getWorkScene(2800, 1000, 500, 4, 900, 2040, 3088).headingVisible, false)
  // Scroll back up past All Works → heading returns.
  assert.equal(getWorkScene(1800, 1000, 500, 4, 900, 2040, 3088).headingVisible, true)
})
