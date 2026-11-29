import { test } from 'node:test'
import assert from 'node:assert/strict'
import { wrapProfileScroll, getProfileLogoScale, getProfileRowOffset, settleProfileRotation } from '../src/lib/profileInteraction.js'

test('the profile reel loops in both directions without reaching an end', () => {
  assert.equal(wrapProfileScroll(0, 748), 0)
  assert.equal(wrapProfileScroll(748, 748), 0)
  assert.equal(wrapProfileScroll(748 * 1000 + 120, 748), 120)
  assert.equal(wrapProfileScroll(-120, 748), 628)
  assert.equal(wrapProfileScroll(120, 0), 0)
})

test('the logo grows from 40 percent to full size during the initial scroll', () => {
  assert.equal(getProfileLogoScale(0, 600), 0.4)
  assert.ok(getProfileLogoScale(150, 600) > 0.4)
  assert.ok(getProfileLogoScale(150, 600) < 1)
  assert.equal(getProfileLogoScale(330, 600), 1)
  assert.equal(getProfileLogoScale(-330, 600), 1)
})

test('text rows move aside only when they intersect the central object', () => {
  const logo = { left: 450, right: 650, top: 200, height: 240 }
  assert.ok(getProfileRowOffset({ left: 440, top: 290, width: 180, height: 20, side: 'left' }, logo) < 0)
  assert.ok(getProfileRowOffset({ left: 480, top: 290, width: 180, height: 20, side: 'right' }, logo) > 0)
  assert.equal(getProfileRowOffset({ left: 440, top: 600, width: 180, height: 20, side: 'left' }, logo), 0)
})

test('rotation settles at a complete turn rather than an arbitrary angle', () => {
  assert.equal(settleProfileRotation(260), 360)
  assert.equal(settleProfileRotation(-260), -360)
  assert.equal(settleProfileRotation(760), 720)
})
