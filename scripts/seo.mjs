import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'

const read = (file) => JSON.parse(readFileSync(file, 'utf8'))
const shown = (item) => item?.status === 1
const global = read('data/global.json')
const catalog = read('data/products/index.json')
const pages = readdirSync('data/pages').filter(name => name.endsWith('.json')).map(name => read('data/pages/' + name)).filter(shown)
const routes = new Map()
const project = /.(web.app|firebaseapp.com)$/.test(global.siteUrl) ? null : null
let firebaseId
try { firebaseId = read('.firebaserc').projects?.default } catch (error) {
  if (error.code !== 'ENOENT') throw error
}
const base = global.siteUrl || (firebaseId && firebaseId !== 'your-firebase-project-id' ? 'https://' + firebaseId + '.web.app' : '')
if (base && !['https:', 'http:'].includes(new URL(base).protocol)) throw new Error('Use a valid HTTP(S) siteUrl.')
const escape = (value) => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char])
const imagePath = (image) => {
  if (typeof image.url === 'string' && /^(https:\/\/|\/(?![\\/]))/i.test(image.url) && !image.url.includes('\\')) return image.url
  return image.folder && image.file ? '/assets/images/' + image.folder + '/' + encodeURIComponent(image.file) : ''
}
const add = (route, seo) => {
  if (!/^\/(?:[a-z0-9]+(?:-[a-z0-9]+)*(?:\/[a-z0-9]+(?:-[a-z0-9]+)*)*)?$/.test(route)) throw new Error('Invalid route: ' + route)
  if (routes.has(route)) throw new Error('Duplicate route: ' + route)
  routes.set(route, seo)
}

for (const page of pages) {
  const seo = shown(page.seo) ? page.seo : {}
  add(page.path, { ...seo, image: shown(seo.image) ? seo.image : shown(page.hero) ? page.hero.image : undefined })
}
if (shown(catalog) && routes.has(catalog.path)) {
  for (const entry of catalog.collections.filter(shown)) {
    if (!/^[a-z0-9-]+\.json$/.test(entry.file)) throw new Error('Invalid collection filename.')
    const collection = read('data/products/collections/' + entry.file)
    if (!shown(collection)) continue
    for (const item of collection.items.filter(shown)) {
      const category = catalog.categories.find(category => shown(category) && category.id === item.category)
      if (!category) continue
      const seo = shown(item.seo) ? item.seo : { title: item.name + ' | ' + global.brand, description: category.label + ' | ' + global.brand }
      add(catalog.path + '/' + item.id, { ...seo, image: shown(seo.image) ? seo.image : item.images?.find(shown) })
    }
  }
}

const marker = '<!-- CMS_METADATA -->'
const metadataEnd = '<!-- /CMS_METADATA -->'
const template = readFileSync('dist/index.html', 'utf8')
const start = template.indexOf(marker)
const end = template.indexOf(metadataEnd)
if (start < 0) throw new Error('CMS metadata placeholder is missing. Run vite build first.')
const suffix = end >= 0 ? end + metadataEnd.length : start + marker.length
const metadata = (route, seo) => {
  const title = escape(seo?.title || global.brand)
  const desc = escape(seo?.description)
  const url = base && route ? escape(new URL(route, base).href) : ''
  const image = shown(seo?.image) ? escape(base ? new URL(imagePath(seo.image), base).href : imagePath(seo.image)) : ''
  const logo = shown(global.logo) ? '<link rel="icon" href="' + escape(imagePath(global.logo)) + '">' : ''
  return [
    '<title>' + title + '</title>', logo,
    '<meta name="description" content="' + desc + '">',
    '<meta name="robots" content="' + (seo ? 'index, follow' : 'noindex') + '">',
    '<meta property="og:type" content="website">',
    '<meta property="og:title" content="' + title + '">',
    '<meta property="og:description" content="' + desc + '">',
    image && '<meta property="og:image" content="' + image + '">',
    url && '<meta property="og:url" content="' + url + '">',
  ].filter(Boolean).join('\n    ')
}

const output = (file, route, seo) => {
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, template.slice(0, start) + marker + '\n    ' + metadata(route, seo) + '\n    ' + metadataEnd + template.slice(suffix))
}
output('dist/index.html', '/', routes.get('/'))
for (const [route, seo] of routes) if (route !== '/') output('dist' + route + '.html', route, seo)
const urls = base ? [...routes.keys()].map(route => '  <url><loc>' + escape(new URL(route, base).href) + '</loc></url>') : []
writeFileSync('dist/sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + urls.join('\n') + '\n</urlset>\n')
writeFileSync('dist/robots.txt', 'User-agent: *\nAllow: /\n' + (base ? 'Sitemap: ' + new URL('/sitemap.xml', base).href + '\n' : ''))
if (!base) console.log('Set siteUrl or configure .firebaserc to populate sitemap and absolute social URLs.')
console.log('Generated metadata for ' + routes.size + ' public routes.')

