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

test('the archive excludes the personal portfolio and retains the other projects', () => {
  assert.equal(projects.length, 9)
  assert.equal(projects.some(project => project.slug === 'personal-portfolio'), false)
  for (const id of [1, 2, 3, 5, 6, 7, 8, 9, 10]) assert.ok(projects.some(project => project.id === id))
  assert.equal(new Set(projects.map(project => project.slug)).size, projects.length)
})

test('featured cards have images and individual routes without fabricating Sonority metadata', () => {
  assert.equal(homepageProjects.length, 4)
  for (const project of homepageProjects) {
    assert.ok(project.image.startsWith('/images/'))
    assert.equal(project.path, `/work/${project.slug}`)
  }
  const sonority = homepageProjects[1]
  assert.equal(sonority.image, '/images/YTMZm6POC0hhp9b7BKyULLcMkhg.avif')
  assert.equal(sonority.external, 'https://sonoritymusic.net/')
  assert.equal(sonority.date, undefined)
  assert.equal(sonority.role, undefined)
})

test('cards stay full size until covered, then scale continuously like Turugshan', () => {
  assert.deepEqual(getWorkTransform(-1, 0, 4), { scale: 1, y: 0 })
  assert.deepEqual(getWorkTransform(0, 0, 4), { scale: 1, y: 0 })

  // Fractional progress must animate between steps (not jump by whole panels).
  const mid = getWorkTransform(0.5, 0, 4)
  const one = getWorkTransform(1, 0, 4)
  const two = getWorkTransform(2, 0, 4)
  assert.ok(mid.scale < 1 && mid.scale > one.scale)
  assert.ok(one.scale < mid.scale && two.scale < one.scale)

  // Measured Turugshan samples: ~0.936 at 1vh, ~0.84 at 2vh.
  assert.deepEqual(one, { scale: 0.85, y: -60 })
  assert.deepEqual(two, { scale: 0.8, y: -70 })

  assert.deepEqual(getWorkTransform(100, 0, 4), getWorkTransform(3, 0, 4))
})

test('receding cards keep Turugshan sticky steps inside the viewport', () => {
  for (const progress of [0, 0.25, 1, 2, 3, 2, 1, 0]) {
    for (let index = 0; index < 4; index++) {
      const { y, scale } = getWorkTransform(progress, index, 4)
      const stickyTop = index * 20
      const cardHeight = 637
      assert.ok((900 - cardHeight) / 2 + stickyTop + y + (1 - scale) * cardHeight / 2 >= 0, 'center-origin shrinking must keep the card top in view')
      assert.ok(stickyTop + y + cardHeight * scale <= 900, 'a stacked card must fit inside the viewport')
    }
  }
})

test('the last card stays readable and reduced motion disables the transforms', () => {
  assert.deepEqual(getWorkTransform(3, 3, 4), { scale: 1, y: 0 })
  assert.deepEqual(getWorkTransform(2, 0, 4, true), { scale: 1, y: 0 })
})
