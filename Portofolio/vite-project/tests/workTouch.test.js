import { test } from 'node:test'
import assert from 'node:assert/strict'
import WorkConstellationScene from '../src/lib/workConstellationScene.js'

function scene() {
  const instance = Object.create(WorkConstellationScene.prototype)
  instance.canvas = { getBoundingClientRect: () => ({ left: 10, top: 20, width: 400, height: 800 }) }
  instance.mouse = { set(x, y) { this.x = x; this.y = y } }
  instance.wheelTarget = 0
  instance.scrambleTimeouts = []
  instance.indexEl = { textContent: '009' }
  instance.labelEl = { textContent: 'INDEX' }
  return instance
}

test('touch hold picks a canvas point and immediately displays its work index', () => {
  const instance = scene()
  instance.onTouchStart({ target: instance.canvas, touches: [{ clientX: 210, clientY: 420 }] })
  assert.equal(instance.mouse.x, 0)
  assert.equal(instance.mouse.y, 0)
  assert.equal(instance.touchHolding, true)
  instance.triggerScramble('002', 'Persil')
  assert.equal(instance.indexEl.textContent, '002')
  assert.equal(instance.labelEl.textContent, 'Persil')
  instance.onTouchEnd()
  assert.equal(instance.touchHolding, false)
  assert.equal(instance.mouse.x, 9999)
})

test('small finger jitter retains preview; a swipe releases it and cancels navigation', () => {
  const instance = scene()
  instance.onTouchStart({ target: instance.canvas, touches: [{ clientX: 100, clientY: 400 }] })
  instance.onTouchMove({ touches: [{ clientX: 102, clientY: 398 }] })
  assert.equal(instance.touchHolding, true)
  assert.equal(instance.wheelTarget, 0)
  instance.onTouchMove({ touches: [{ clientX: 100, clientY: 370 }] })
  assert.equal(instance.touchHolding, false)
  assert.equal(instance.touchMoved, true)
  assert.equal(instance.wheelTarget, 75)
  instance.onClick({ clientX: 100, clientY: 370 })
  instance.onTouchEnd()
  instance.onTouchStart({ target: instance.canvas, touches: [{ clientX: 100, clientY: 400 }] })
  assert.equal(instance.touchMoved, false)
})

test('touching navigation controls does not select a work', () => {
  const instance = scene()
  instance.onTouchStart({ target: {}, touches: [{ clientX: 100, clientY: 400 }] })
  assert.equal(instance.touchHolding, undefined)
  assert.equal(instance.mouse.x, undefined)
})
