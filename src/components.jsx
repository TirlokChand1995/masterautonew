import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import DOMPurify from 'dompurify'
import { asset, footer, global, navigation, pageAt, safeLink, shown, visible } from './content'

export function Copy({ block }) {
  if (!shown(block) || !block.html) return null
  const html = DOMPurify.sanitize(block.html, {
    ALLOWED_TAGS: ['p', 'strong', 'b', 'em', 'i', 'u', 'ul', 'ol', 'li', 'a', 'br', 'small', 'sub', 'sup', 'blockquote'],
    ALLOWED_ATTR: ['href', 'title'],
    ALLOWED_URI_REGEXP: /^(\/(?![\\/])|#|https?:\/\/|mailto:|tel:)/i,
  })
  return <div className="copy" dangerouslySetInnerHTML={{ __html: html }} />
}

export function Picture({ image, priority = false, className = '' }) {
  const [broken, setBroken] = useState(false)
  const source = asset(image)
  if (!shown(image) || !source) return null
  const variants = visible(image.variants)
  const fallback = shown(global.fallbackImage) && asset(global.fallbackImage)
  if (broken && !fallback) return <div className={'image-empty ' + className} role="img" aria-label={image.alt || 'Image placeholder'} data-label={image.alt || 'Image placeholder'} />
  return <img className={className} src={broken ? fallback : source}
    srcSet={!broken && !image.url && variants.length ? variants.map(item => asset({ ...image, ...item }) + ' ' + item.width + 'w').join(', ') : undefined}
    sizes={image.sizes} alt={image.alt ?? ''} width={image.width} height={image.height}
    loading={priority ? 'eager' : 'lazy'} fetchPriority={priority ? 'high' : undefined} decoding="async"
    onError={broken ? undefined : () => setBroken(true)} />
}

export function Action({ item, className = 'button' }) {
  if (!shown(item) || !safeLink(item.href) || !item.label) return null
  if (item.href.startsWith('/')) {
    if (!pageAt(item.href.split(/[?#]/)[0]) && !item.href.startsWith('/products/')) return null
    return <Link className={className} to={item.href}>{item.label}</Link>
  }
  return <a className={className} href={item.href}>{item.label}</a>
}

export function Header() {
  const [open, setOpen] = useState(false)
  if (!shown(global.header)) return null
  const contact = visible(footer.groups).find(group => group.title === 'Contact')
  return <header className="site-header">
    {contact && <div className="utility-bar"><div className="wrap utility-row">
      <Copy block={contact.copy} />
      <div className="utility-links">{visible(contact.links).map(item => <Action key={item.href} item={item} className="utility-link" />)}</div>
    </div></div>}
    <div className="wrap header-row">
      <Link className="brand" to={pageAt('/') ? '/' : (visible(navigation).find(item => pageAt(item.href))?.href ?? '/')}>
        <Picture image={global.logo} priority /><span>{global.brand}{global.tagline && <small>{global.tagline}</small>}</span>
      </Link>
      <button className="menu-button" type="button" aria-controls="main-navigation" aria-expanded={open} onClick={() => setOpen(!open)}>
        {open ? global.labels.closeMenu : global.labels.menu}
      </button>
      <nav id="main-navigation" className={open ? 'navigation open' : 'navigation'} aria-label={global.labels.navigation} onKeyDown={event => { if (event.key === 'Escape') setOpen(false) }}>
        {visible(navigation).filter(item => pageAt(item.href)).map(item =>
          <NavLink key={item.href} to={item.href} end={item.href === '/'} onClick={() => setOpen(false)}>{item.label}</NavLink>)}
      </nav>
      <Action item={global.header.action} className="button header-action" />
    </div>
  </header>
}

export function Footer() {
  if (!shown(footer)) return null
  return <footer className="site-footer"><div className="wrap footer-grid">
    <div><div className="footer-brand">{global.brand}</div><Copy block={footer.copy} /></div>
    {visible(footer.groups).map(group => <div key={group.title}>
      <h2>{group.title}</h2><Copy block={group.copy} />
      {visible(group.useNavigation ? navigation : group.links).map(item => <Action key={item.href} item={item} className="footer-link" />)}
    </div>)}
  </div><div className="wrap footer-base"><Copy block={footer.bottom} /></div></footer>
}

export function Breadcrumbs({ label, parent }) {
  if (!shown(global.breadcrumbs)) return null
  return <nav className="breadcrumbs wrap" aria-label={global.labels.breadcrumbs}>
    <Action item={global.breadcrumbs.home} className="breadcrumb-link" />
    {parent && <Action item={parent} className="breadcrumb-link" />}
    <span aria-current="page">{label}</span>
  </nav>
}

export function Hero({ hero, home = false }) {
  const [active, setActive] = useState(0)
  if (!shown(hero)) return null
  const slides = home ? [hero, ...visible(hero.slides)] : [hero]
  const slide = slides[active] || hero
  return <section className={'hero ' + (home ? 'hero-home' : 'hero-inner')} aria-label={home ? 'Manufacturing highlights' : undefined}>
    <Picture key={asset(slide.image)} image={slide.image} className="hero-image" priority />
    <div className="wrap hero-body">
      <div className="hero-content" key={active} aria-live="polite">
      <p className="eyebrow">{slide.eyebrow}</p>
      <h1>{slide.title}</h1><Copy block={slide.copy} />
      <div className="actions">{visible(slide.buttons).map((item, i) => <Action key={item.href} item={item} className={i ? 'button secondary' : 'button'} />)}</div>
      </div>
      {slides.length > 1 && <div className="hero-controls">
        <button type="button" aria-label="Previous highlight" onClick={() => setActive((active + slides.length - 1) % slides.length)}>←</button>
        <div className="hero-dots">{slides.map((item, i) => <button type="button" key={item.title} className={i === active ? 'selected' : ''} aria-label={'Show ' + item.title} aria-pressed={i === active} onClick={() => setActive(i)} />)}</div>
        <button type="button" aria-label="Next highlight" onClick={() => setActive((active + 1) % slides.length)}>→</button>
      </div>}
    </div>
  </section>
}

export function Section({ section }) {
  if (!shown(section)) return null
  const items = visible(section.items)
  return <section id={section.id} className={'section ' + (section.tone === 'dark' ? 'dark' : section.tone === 'muted' ? 'muted' : '') + (section.theme ? ' section-' + section.theme : '')}>
    <div className={'wrap ' + (section.layout === 'split' && shown(section.image) ? 'split' : '')}>
      <div className="section-intro">
        {section.eyebrow && <p className="eyebrow">{section.eyebrow}</p>}
        {section.title && <h2>{section.title}</h2>}
        <Copy block={section.copy} />
        <div className="actions">{visible(section.buttons).map(item => <Action key={item.href} item={item} />)}</div>
      </div>
      <Picture image={section.image} className="section-image" />
      {items.length > 0 && <div className="grid">{items.map(item => <article className="card" key={item.id ?? item.title}>
        <Picture image={item.image} className="card-image" />
        <div className="card-body"><h3>{item.title}</h3><Copy block={item.copy} />
        <Action item={item.button} className="text-link" /></div>
      </article>)}</div>}
    </div>
  </section>
}

