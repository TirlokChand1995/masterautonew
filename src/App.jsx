import { lazy, Suspense, useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { Breadcrumbs, Footer, Header, Hero, Section } from './components'
import { global, pageAt, visible, catalog } from './content'
import { Missing, Seo } from './page-tools'
import './index.css'

const Catalog = lazy(() => import('./Catalog'))

export default function App() {
  const { pathname } = useLocation()
  const path = pathname.replace(/\/+$/, '') || '/'
  const page = pageAt(path)
  const product = pageAt(catalog.path) && path.startsWith(catalog.path + '/') ? path.slice(catalog.path.length + 1) : null
  useEffect(() => { window.scrollTo(0, 0) }, [path])
  return <><a className="skip" href="#main">{global.labels.skip}</a><Header key={path} />
    <main id="main">
      {product ? <Suspense fallback={<p className="wrap">{global.labels.loading}</p>}><Catalog productId={product} /></Suspense>
      : page ? <><Seo entry={page} />{path !== '/' && <Breadcrumbs label={page.label} />}
        <Hero key={path} hero={page.hero} home={path === '/'} />
        {path === '/' && visible(page.highlights).length > 0 && <div className="capability-bar"><div className="wrap capability-row">{visible(page.highlights).map(item => <span key={item.title}><strong>{item.title}</strong><small>{item.label}</small></span>)}</div></div>}
        {visible(page.sections).map(section => section.layout === 'catalog'
          ? <Suspense key={section.id} fallback={<p className="wrap">{global.labels.loading}</p>}><Catalog section={section} /></Suspense>
          : <Section key={section.id} section={section} />)}</>
      : <Missing />}
    </main><Footer /></>
}

