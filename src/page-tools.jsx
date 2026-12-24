import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { Action } from './components'
import { asset, global, shown } from './content'

export function Seo({ entry }) {
  const { pathname } = useLocation()
  useEffect(() => {
    const seo = shown(entry?.seo) ? entry.seo : {}
    const title = seo.title || global.brand
    const description = seo.description || ''
    document.title = title
    const set = (attribute, name, content) => {
      let tag = document.head.querySelector('meta[' + attribute + '="' + name + '"]')
      if (!tag) { tag = document.createElement('meta'); tag.setAttribute(attribute, name); document.head.append(tag) }
      tag.content = content
    }
    const origin = global.siteUrl || location.origin
    set('name', 'description', description)
    set('name', 'robots', entry ? 'index, follow' : 'noindex')
    set('property', 'og:title', title)
    set('property', 'og:description', description)
    set('property', 'og:type', 'website')
    set('property', 'og:url', new URL(pathname, origin).href)
    const image = shown(seo.image) ? seo.image : entry?.hero?.image
    set('property', 'og:image', shown(image) && asset(image) ? new URL(asset(image), origin).href : '')
  }, [entry, pathname])
  return null
}

export function Missing() {
  return <section className="section wrap"><Seo /><h1>{global.notFound.title}</h1><Action item={global.notFound.button} /></section>
}

