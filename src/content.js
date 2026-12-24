import global from '../data/global.json'
import navigation from '../data/navigation.json'
import footer from '../data/footer.json'
import catalog from '../data/products/index.json'

export { global, navigation, footer, catalog }
export const shown = (item) => item?.status === 1
export const visible = (items = []) => items.filter(shown)
export const pages = Object.values(import.meta.glob('../data/pages/*.json', { eager: true, import: 'default' }))
export const pageAt = (path) => pages.find(page => page.path === path && shown(page))
export const productPath = (product) => catalog.path + '/' + product.id
export const asset = (image) => {
  if (!image) return ''
  if (typeof image.url === 'string' && /^(https:\/\/|\/(?![\\/]))/i.test(image.url) && !image.url.includes('\\')) return image.url
  return image.folder && image.file ? '/assets/images/' + image.folder + '/' + encodeURIComponent(image.file) : ''
}
export const safeLink = (url) => typeof url === 'string' && /^(\/(?![\\/])|#|https?:\/\/|mailto:|tel:)/i.test(url) && !url.includes('\\') && Array.from(url).every(char => char.charCodeAt(0) > 32)

