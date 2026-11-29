import { test } from 'node:test'
import assert from 'node:assert/strict'
import { getProfileAge } from '../src/lib/profileAge.js'

test('age is calendar years, months and days since 16 January 2006', () => {
  assert.equal(getProfileAge(new Date('2026-11-29T05:00:00Z')), '20:10:13')
  assert.equal(getProfileAge(new Date('2027-01-16T05:00:00Z')), '21:00:00')
  assert.equal(getProfileAge(new Date('2027-01-15T05:00:00Z')), '20:11:30')
  assert.equal(getProfileAge(new Date('2027-02-15T05:00:00Z')), '21:00:30')
})

test('age rolls over at midnight in Jakarta', () => {
  assert.equal(getProfileAge(new Date('2027-01-15T16:59:59Z')), '20:11:30')
  assert.equal(getProfileAge(new Date('2027-01-15T17:00:00Z')), '21:00:00')
})
