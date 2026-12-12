import { test } from 'node:test'
import assert from 'node:assert/strict'
import { getSectionEntrance, getCertificationCardProgress, retainCertificationEntrance } from '../src/lib/sectionEntrance.js'

test('About holds a visible title over blank content before revealing it', () => {
  assert.deepEqual(getSectionEntrance('about', 0, 620), { title: 1, content: 0, details: 0 })
  assert.equal(getSectionEntrance('about', 40, 620).content, 0)
  assert.ok(getSectionEntrance('about', 200, 620).content > 0)
  assert.equal(getSectionEntrance('about', 420, 620).content, 1)
})

test('Certifications reveals title, then cards, then card one details', () => {
  assert.deepEqual(getSectionEntrance('certifications', 0, 620), { title: 0, content: 0, details: 0 })
  const title = getSectionEntrance('certifications', 120, 620)
  assert.ok(title.title > 0)
  assert.equal(title.content, 0)
  assert.equal(title.details, 0)
  const cards = getSectionEntrance('certifications', 500, 620)
  assert.equal(cards.title, 1)
  assert.ok(cards.content > 0)
  assert.equal(cards.details, 0)
  const details = getSectionEntrance('certifications', 1000, 620)
  assert.equal(details.content, 1)
  assert.ok(details.details > 0)
  assert.deepEqual(getSectionEntrance('certifications', 1200, 620), { title: 1, content: 1, details: 1 })
})

test('certification details are ready shortly after the cards finish rising', () => {
  const before = getSectionEntrance('certifications', 620 * 1.4, 620)
  assert.equal(before.details, 0)
  const after = getSectionEntrance('certifications', 620 * 1.45, 620)
  assert.equal(after.content, 1)
  assert.ok(after.details > 0)
})

test('mobile certifications keep the sequence but finish within one viewport of travel', () => {
  const viewport = 844
  const title = getSectionEntrance('certifications', viewport * 0.13, viewport, false, true)
  assert.equal(title.title, 1)
  assert.equal(title.content, 0)
  const cards = getSectionEntrance('certifications', viewport * 0.5, viewport, false, true)
  assert.ok(cards.content > 0 && cards.content < 1)
  assert.equal(cards.details, 0)
  assert.deepEqual(getSectionEntrance('certifications', viewport, viewport, false, true), { title: 1, content: 1, details: 1 })
  assert.deepEqual(getSectionEntrance('about', 200, viewport, false, true), getSectionEntrance('about', 200, viewport))
})

test('scroll phases scale with viewport height and reverse without retaining stale visibility', () => {
  for (const kind of ['about', 'certifications']) {
    assert.deepEqual(getSectionEntrance(kind, 310, 620), getSectionEntrance(kind, 400, 800))
    const start = getSectionEntrance(kind, -100, 620)
    getSectionEntrance(kind, 2000, 620)
    assert.deepEqual(getSectionEntrance(kind, -100, 620), start)
    assert.deepEqual(getSectionEntrance(kind, 0, 620, true), { title: 1, content: 1, details: 1 })
  }
})

test('certification cards rise individually in left-to-right order', () => {
  for (let index = 0; index < 5; index++) {
    assert.equal(getCertificationCardProgress(0, index, 5), 0)
    assert.equal(getCertificationCardProgress(1, index, 5), 1)
  }
  const halfway = Array.from({ length: 5 }, (_, index) => getCertificationCardProgress(0.35, index, 5))
  assert.ok(halfway[0] > halfway[1])
  assert.ok(halfway[1] > halfway[2])
  assert.equal(halfway.at(-1), 0)
  assert.equal(getCertificationCardProgress(0.35, 0, 5), halfway[0])
  assert.equal(getCertificationCardProgress(1, 0, 1), 1)
})

test('a revealed certification section stays visible when scroll reverses', () => {
  let previous={title:0,content:0,details:0}
  for(const travel of [0,300,700,1200,700,300,0]){
    const next=retainCertificationEntrance(previous,getSectionEntrance('certifications',travel,620))
    assert.ok(next.content>=previous.content)
    assert.ok(next.details>=previous.details)
    previous=next
  }
  assert.deepEqual(previous,{title:1,content:1,details:1})
  assert.equal(getSectionEntrance('certifications',620*.64,620).content<.5,true)
  assert.equal(getSectionEntrance('certifications',620*1.42,620).content,1)
})
