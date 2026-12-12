import { projects } from '../data/projects.js'

export const SEO_ORIGIN = 'https://jeremyjoseph.vercel.app'
export const SEO_NAME = 'Jeremy Joseph Pohar'
const intro = 'A Software Engineer, Full-Stack Developer, and Founder with over 4 years of experience building secure, scalable digital products across web, mobile, and AI.'
const image = `${SEO_ORIGIN}/weblogo.png`
const person = {
  '@type': 'Person', '@id': `${SEO_ORIGIN}/#person`, name: SEO_NAME,
  alternateName: ['Jeremy Joseph', 'Jeremy', 'CaffeinatedR4t'], url: `${SEO_ORIGIN}/`,
  jobTitle: ['Software Engineer', 'Full-Stack Developer', 'Founder'],
  description: intro, homeLocation: { '@type': 'City', name: 'Jakarta, Indonesia' },
  knowsAbout: ['Software Engineering', 'Full-Stack Development', 'Cybersecurity', 'Secure Coding', 'Web Applications', 'Mobile Applications', 'Artificial Intelligence'],
  mainEntityOfPage: { '@id': `${SEO_ORIGIN}/about#webpage` },
  sameAs: ['https://github.com/CaffeinatedR4t', 'https://www.linkedin.com/in/jeremyjosephpohar/', 'https://instagram.com/jeremyjpohar'],
}

function page(path, title, description, heading, content, type = 'WebPage', project = null) {
  return { path, title, description, heading, content, type, project,
    canonical: SEO_ORIGIN + path, robots: 'index, follow, max-image-preview:large' }
}

export const seoPages = [
  page('/', `Jeremy Joseph | ${SEO_NAME} Portfolio`,
    'Jeremy Joseph Pohar, also known as Jeremy Joseph, is a Software Engineer (SWE), Full-Stack Developer, and Founder in Jakarta with a focus on cybersecurity.',
    `${SEO_NAME} — Software Engineer & Full-Stack Developer`, intro),
  page('/about', `About ${SEO_NAME} | Software Engineer`,
    'Meet Jeremy Joseph (Jeremy Joseph Pohar), a Software Engineer and Founder in Jakarta with 4+ years in full-stack development, web, mobile, AI, and secure software.',
    `About ${SEO_NAME}`, intro, 'ProfilePage'),
  page('/work', `Works & Projects | ${SEO_NAME} Portfolio`,
    'Jeremy Joseph’s portfolio: software engineering and full-stack projects by Jeremy Joseph Pohar, including Gridism, Persil, EcoSort, and cybersecurity research.',
    `Works by ${SEO_NAME}`, 'Selected software engineering, full-stack development, mobile applications, AI, and cybersecurity projects.', 'CollectionPage'),
  page('/contact', `Contact ${SEO_NAME} | Work Together`,
    'Contact Jeremy Joseph (Jeremy Joseph Pohar), a Jakarta-based Software Engineer and Full-Stack Developer, for web, mobile, and AI projects.',
    `Contact ${SEO_NAME}`, 'Discuss a project with Jeremy Joseph Pohar. Email jeremy.yosep@gmail.com or use the contact form.', 'ContactPage'),
  ...projects.map(project => page(project.path,
    project.slug === 'xss-mitigation' ? `XSS Mitigation & Cybersecurity | ${SEO_NAME}` : `${project.title} | ${SEO_NAME} Portfolio`,
    `${project.title} by Jeremy Joseph (${SEO_NAME}). ${project.description}`,
    project.title, project.fullDescription || project.description, 'WebPage', project)),
]

export function getSeoPage(location) {
  const url = new URL(location, SEO_ORIGIN)
  const path = url.pathname.replace(/\/+$/, '') || '/'
  const found = seoPages.find(item => item.path === path)
  if (found) {
    if (path === '/' && url.searchParams.get('crt-source') === '1') {
      return { ...found, robots: 'noindex, follow, indexifembedded' }
    }
    return url.searchParams.has('crt-source') ? { ...found, robots: 'noindex, follow' } : found
  }
  if (path === '/test') return { ...seoPages[0], path, title: `Design Preview | ${SEO_NAME}`, robots: 'noindex, follow' }
  return { ...page(path, `Page Not Found | ${SEO_NAME}`, 'This portfolio page could not be found.', 'Page not found', 'Visit the homepage or explore the project archive.'), robots: 'noindex, follow' }
}

export function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character])
}

export function structuredData(metadata) {
  const projectId = `${metadata.canonical}#project`
  const collectionId = `${metadata.canonical}#projects`
  const mainEntity = metadata.project ? projectId : metadata.path === '/work' ? collectionId : person['@id']
  const graph = [person, {
    '@type': 'WebSite', '@id': `${SEO_ORIGIN}/#website`, url: `${SEO_ORIGIN}/`,
    name: `${SEO_NAME} Portfolio`, alternateName: ['Jeremy Joseph Portfolio', 'Jeremy Portfolio', 'Jeremy Joseph'],
    inLanguage: 'en', publisher: { '@id': person['@id'] },
  }, {
    '@type': metadata.type, '@id': `${metadata.canonical}#webpage`, url: metadata.canonical,
    name: metadata.title, description: metadata.description,
    inLanguage: 'en',
    isPartOf: { '@id': `${SEO_ORIGIN}/#website` }, about: { '@id': person['@id'] },
    author: { '@id': person['@id'] },
    ...(['/', '/about', '/work'].includes(metadata.path) || metadata.project ? { mainEntity: { '@id': mainEntity } } : {}),
  }]
  if (metadata.project) graph.push({
    '@type': 'CreativeWork', '@id': projectId, name: metadata.project.title, url: metadata.canonical,
    description: metadata.content, author: { '@id': person['@id'] },
    mainEntityOfPage: { '@id': `${metadata.canonical}#webpage` },
    inLanguage: 'en',
    image: new URL(metadata.project.image, SEO_ORIGIN).href,
    keywords: metadata.project.tags.join(', '),
  })
  if (metadata.path === '/work') graph.push({
    '@type': 'ItemList', '@id': collectionId, name: `Projects by ${SEO_NAME}`,
    numberOfItems: projects.length,
    itemListElement: projects.map((project, index) => ({
      '@type': 'ListItem', position: index + 1, name: project.title,
      url: SEO_ORIGIN + project.path,
    })),
  })
  if (metadata.path !== '/') graph.push({
    '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${SEO_ORIGIN}/` },
      ...(metadata.project ? [{ '@type': 'ListItem', position: 2, name: 'Works', item: `${SEO_ORIGIN}/work` }] : []),
      { '@type': 'ListItem', position: metadata.project ? 3 : 2, name: metadata.heading, item: metadata.canonical },
    ],
  })
  return { '@context': 'https://schema.org', '@graph': graph }
}

export function renderSeoHead(metadata) {
  const e = escapeHtml
  return `<title>${e(metadata.title)}</title>
    <meta name="description" content="${e(metadata.description)}" />
    <meta name="author" content="${SEO_NAME}" />
    <meta name="robots" content="${e(metadata.robots)}" />
    <link rel="canonical" href="${e(metadata.canonical)}" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="${SEO_NAME} Portfolio" />
    <meta property="og:locale" content="en_US" />
    <meta property="og:url" content="${e(metadata.canonical)}" />
    <meta property="og:title" content="${e(metadata.title)}" />
    <meta property="og:description" content="${e(metadata.description)}" />
    <meta property="og:image" content="${image}" />
    <meta property="og:image:width" content="500" />
    <meta property="og:image:height" content="500" />
    <meta property="og:image:alt" content="${SEO_NAME} — Software Engineer, Full-Stack Developer, Founder" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${e(metadata.title)}" />
    <meta name="twitter:description" content="${e(metadata.description)}" />
    <meta name="twitter:image" content="${image}" />
    <meta name="twitter:image:alt" content="${SEO_NAME} Portfolio" />
    <script id="portfolio-structured-data" type="application/ld+json">${JSON.stringify(structuredData(metadata)).replace(/</g, '\\u003c')}</script>`
}

export function renderSeoBody(metadata) {
  const e = escapeHtml
  const archive = metadata.path === '/' || metadata.path === '/work'
    ? `<section><h2>Software engineering projects</h2><ul>${projects.map(project => `<li><a href="${project.path}">${e(project.title)}</a><p>${e(project.description)}</p></li>`).join('')}</ul></section>` : ''
  return `<main aria-label="Portfolio introduction"><h1>${e(metadata.heading)}</h1><p>${e(metadata.content)}</p>${metadata.project ? `<p>Built with ${e(metadata.project.tags.join(', '))}.</p>` : ''}${archive}<nav aria-label="Portfolio pages"><a href="/">Home</a> · <a href="/about">About</a> · <a href="/work">Works</a> · <a href="/contact">Contact</a></nav></main>`
}

export function renderSitemap() {
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${seoPages.map(item => `  <url><loc>${escapeHtml(item.canonical)}</loc></url>`).join('\n')}\n</urlset>\n`
}

export function applySeo(location) {
  const metadata = getSeoPage(location)
  const template = document.createElement('template')
  template.innerHTML = renderSeoHead(metadata)
  document.head.querySelectorAll('title, meta[name="description"], meta[name="author"], meta[name="robots"], link[rel="canonical"], meta[property^="og:"], meta[name^="twitter:"], #portfolio-structured-data').forEach(element => element.remove())
  document.head.append(template.content)
}
