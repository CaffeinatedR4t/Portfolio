import { test } from 'node:test'
import assert from 'node:assert/strict'
import { projects } from '../src/data/projects.js'
import { getProjectTitleWords, getProjectTitleLayout } from '../src/lib/projectTitle.js'

test('every project title preserves all words without truncation', () => {
  for (const project of projects) {
    assert.equal(getProjectTitleWords(project.title).join(' '), project.title)
  }
})

test('AI research title keeps Student Learning after the first two words', () => {
  const project = projects.find(project => project.slug === 'ai-student-learning')
  assert.deepEqual(getProjectTitleWords(project.title), ['AI', 'in', 'Student', 'Learning'])
})

test('whitespace is normalized without losing short or long title words', () => {
  assert.deepEqual(getProjectTitleWords('Gridism'), ['Gridism'])
  assert.deepEqual(getProjectTitleWords(' AI  in\nStudent Learning '), ['AI', 'in', 'Student', 'Learning'])
})

test('layout keeps the original size whenever the complete title fits in two rows', () => {
  const layout = getProjectTitleLayout('AI in Student Learning', 16, text => text.length)
  assert.equal(layout.scale, 1)
  assert.equal(layout.lines.length, 2)
  assert.equal(layout.lines.join(' '), 'AI in Student Learning')
})

test('long titles fit exactly within two rows rather than wrapping into a third', () => {
  for (const project of projects) {
    const layout = getProjectTitleLayout(project.title, 12, text => text.length)
    assert.ok(layout.lines.length <= 2)
    assert.equal(layout.lines.join(' '), project.title)
    assert.ok(Math.max(...layout.lines.map(line => line.length)) * layout.scale <= 12.0001)
  }
})
