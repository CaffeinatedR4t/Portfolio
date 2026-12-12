import { test } from 'node:test'
import assert from 'node:assert/strict'
import { projects } from '../src/data/projects.js'
import { SEO_ORIGIN, getSeoPage, seoPages, renderSeoHead, renderSeoBody, renderSitemap, structuredData } from '../src/lib/seo.js'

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

test('short-name discovery retains the full identity without a meta keyword list', () => {
  const home = getSeoPage('/')
  assert.match(home.title, /^Jeremy Joseph \| Jeremy Joseph Pohar Portfolio$/)
  assert.match(home.description, /Software Engineer \(SWE\)/)
  assert.match(home.description, /Full-Stack Developer/)
  assert.match(home.description, /cybersecurity/i)
  assert.ok(!renderSeoHead(home).includes('name="keywords"'))
})

test('person and website aliases are real names, with authored projects linked to one identity', () => {
  const home = structuredData(getSeoPage('/'))['@graph']
  const person = home.find(node => node['@type'] === 'Person')
  const website = home.find(node => node['@type'] === 'WebSite')
  assert.deepEqual(person.alternateName, ['Jeremy Joseph', 'Jeremy', 'CaffeinatedR4t'])
  assert.ok(person.knowsAbout.includes('Cybersecurity'))
  assert.ok(website.alternateName.includes('Jeremy Portfolio'))
  assert.ok(website.alternateName.includes('Jeremy Joseph Portfolio'))
  assert.equal(home.find(node => node['@type'] === 'WebPage').mainEntity['@id'], person['@id'])
  for (const project of projects) {
    const graph = structuredData(getSeoPage(project.path))['@graph']
    const work = graph.find(node => node['@type'] === 'CreativeWork')
    assert.equal(work['@id'], SEO_ORIGIN + project.path + '#project')
    assert.equal(work.author['@id'], person['@id'])
    assert.equal(graph.find(node => node['@type'] === 'WebPage').mainEntity['@id'], work['@id'])
  }
})

test('project archive schema exposes all existing works as a canonical item list', () => {
  const graph = structuredData(getSeoPage('/work'))['@graph']
  const list = graph.find(node => node['@type'] === 'ItemList')
  assert.equal(list.numberOfItems, projects.length)
  assert.deepEqual(list.itemListElement.map(item => item.url), projects.map(project => SEO_ORIGIN + project.path))
  assert.ok(list.itemListElement.every((item, index) => item.position === index + 1))
})

test('sharing previews use the existing portfolio logo with its actual dimensions', () => {
  const head = renderSeoHead(getSeoPage('/'))
  assert.ok(head.includes('property="og:image" content="https://jeremyjoseph.vercel.app/weblogo.png"'))
  assert.ok(head.includes('name="twitter:image" content="https://jeremyjoseph.vercel.app/weblogo.png"'))
  assert.ok(head.includes('property="og:image:width" content="500"'))
  assert.ok(head.includes('property="og:image:height" content="500"'))
})

test('CRT homepage can contribute embedded content without indexing its internal URL', async () => {
  const embedded = getSeoPage('/?crt-source=1')
  assert.equal(embedded.canonical, SEO_ORIGIN + '/')
  assert.equal(embedded.robots, 'noindex, follow, indexifembedded')
  assert.ok(!getSeoPage('/').robots.includes('noindex'))
  assert.equal(getSeoPage('/about?crt-source=1').robots, 'noindex, follow')
  const {readFile} = await import('node:fs/promises')
  const config = JSON.parse(await readFile(new URL('../vercel.json', import.meta.url), 'utf8'))
  const header = config.headers.find(rule => rule.source === '/' && rule.has?.some(match => match.type === 'query' && match.key === 'crt-source' && match.value === '1'))
  assert.equal(header?.headers.find(item => item.key === 'X-Robots-Tag')?.value, embedded.robots)
})
