import { test } from 'node:test'
import assert from 'node:assert/strict'
import { projects } from '../src/data/projects.js'
import { SEO_ORIGIN, getSeoPage, seoPages, renderSeoHead, renderSeoBody, renderSitemap } from '../src/lib/seo.js'

test('every public route has a unique canonical and title on the new domain', () => {
  assert.equal(SEO_ORIGIN, 'https://jeremyjoseph.vercel.app')
  assert.equal(seoPages.length, projects.length + 4)
  assert.equal(new Set(seoPages.map(page => page.title)).size, seoPages.length)
  for (const page of seoPages) {
    assert.equal(page.canonical, SEO_ORIGIN + page.path)
    assert.match(page.title, /Jeremy Joseph Pohar/)
    assert.ok(page.description.length > 40)
    assert.ok(renderSeoBody(page).includes('<h1>'))
    assert.ok(!renderSeoHead(page).includes('jeremy-joseph.vercel.app'))
    assert.doesNotThrow(() => JSON.parse(renderSeoHead(page).match(/application\/ld\+json">([\s\S]*?)<\/script>/)[1]))
  }
})

test('sitemap lists public pages only, with no fabricated last-modified dates', () => {
  const sitemap = renderSitemap()
  assert.equal((sitemap.match(/<loc>/g) || []).length, seoPages.length)
  assert.ok(!sitemap.includes('/test'))
  assert.ok(!sitemap.includes('lastmod'))
  assert.ok(sitemap.includes('/work/sonority-music-studio'))
})

test('preview and unknown routes are excluded from indexing; URL queries do not change canonical', () => {
  assert.equal(getSeoPage('/about?source=nav').canonical, SEO_ORIGIN + '/about')
  assert.equal(getSeoPage('/about/').canonical, SEO_ORIGIN + '/about')
  assert.equal(getSeoPage('/test').robots, 'noindex, follow')
  assert.equal(getSeoPage('/missing').robots, 'noindex, follow')
})
