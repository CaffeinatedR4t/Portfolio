import { test } from 'node:test'
import assert from 'node:assert/strict'
import { homepageProjects, projects } from '../src/data/projects.js'
import { getWorkTransform } from '../src/lib/works.js'

test('homepage features exactly Gridism, Sonority, Persil, and EcoSort in order', () => {
  assert.deepEqual(homepageProjects.map(project => project.slug), [
    'gridism', 'sonority-music-studio', 'persil', 'ecosort',
  ])
  assert.deepEqual(homepageProjects.map(project => project.title), [
    'Gridism', 'Sonority Music Studio', 'Persil', 'EcoSort',
  ])
})

test('the full project collection retains the previous nine projects', () => {
  assert.equal(projects.length, 10)
  for (let id = 1; id <= 9; id++) assert.ok(projects.some(project => project.id === id))
  assert.equal(new Set(projects.map(project => project.slug)).size, projects.length)
})

test('featured cards have images and individual routes without fabricating Sonority metadata', () => {
  assert.equal(homepageProjects.length, 4)
  for (const project of homepageProjects) {
    assert.ok(project.image.startsWith('/images/'))
    assert.equal(project.path, `/work/${project.slug}`)
  }
  const sonority = homepageProjects[1]
  assert.equal(sonority.external, 'https://sonoritymusic.net/')
  assert.equal(sonority.date, undefined)
  assert.equal(sonority.role, undefined)
})

test('cards remain full size before sticking and recede progressively as panels pass', () => {
  assert.deepEqual(getWorkTransform(-1, 0, 4), { scale: 1, y: 0 })
  assert.deepEqual(getWorkTransform(0, 0, 4), { scale: 1, y: 0 })
  const first = getWorkTransform(1, 0, 4)
  const later = getWorkTransform(2, 0, 4)
  assert.ok(first.scale < 1 && later.scale < first.scale)
  assert.ok(first.y < 0 && later.y < first.y)
  assert.deepEqual(getWorkTransform(100, 0, 4), getWorkTransform(3, 0, 4))
})

test('the last card stays readable and reduced motion disables the transforms', () => {
  assert.deepEqual(getWorkTransform(3, 3, 4), { scale: 1, y: 0 })
  assert.deepEqual(getWorkTransform(2, 0, 4, true), { scale: 1, y: 0 })
})
