import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { resolve } from 'node:path'
import { seoPages, getSeoPage, renderSeoHead, renderSeoBody, renderSitemap } from '../src/lib/seo.js'

const output = resolve('dist')
const base = await readFile(resolve(output, 'index.html'), 'utf8')
for (const metadata of [...seoPages, getSeoPage('/test')]) {
  const html = base
    .replace(/<!-- seo:start -->[\s\S]*?<!-- seo:end -->/, `<!-- seo:start -->\n${renderSeoHead(metadata)}\n<!-- seo:end -->`)
    .replace(/<!-- seo-body:start -->[\s\S]*?<!-- seo-body:end -->/, `<!-- seo-body:start -->\n${renderSeoBody(metadata)}\n<!-- seo-body:end -->`)
  const filename = metadata.path === '/' ? 'index.html' : `${metadata.path.slice(1)}.html`
  const target = resolve(output, filename)
  await mkdir(resolve(target, '..'), { recursive: true })
  await writeFile(target, html)
}
await writeFile(resolve(output, 'sitemap.xml'), renderSitemap())
console.log(`Generated search-readable HTML and metadata for ${seoPages.length} public routes; preview is noindex.`)
