import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Action, Breadcrumbs, Copy, Picture } from './components'
import { asset, catalog, global, pageAt, productPath, shown, visible } from './content'
import { Missing, Seo } from './page-tools'

const collections = import.meta.glob('../data/products/collections/*.json', { eager: true, import: 'default' })
const products = visible(catalog.collections).flatMap(collection => {
  const data = collections['../data/products/collections/' + collection.file]
  return shown(data) ? visible(data.items) : []
}).filter(product => visible(catalog.categories).some(category => category.id === product.category))
  .sort((a, b) => (a.order ?? Infinity) - (b.order ?? Infinity))
const labels = catalog.labels
const categoryName = (id) => visible(catalog.categories).find(category => category.id === id)?.label

function ProductCard({ product }) {
  return <article className="card product-card">
    <Picture key={product.id} image={visible(product.images)[0]} className="card-image" />
    <div className="card-body">
      <p className="eyebrow">{categoryName(product.category)}</p>
      <h3>{product.name}</h3>
      {product.code && <p>{product.code}</p>}
      <Action item={{ ...labels.view, href: productPath(product) }} className="text-link" />
    </div>
  </article>
}

function Listing({ section }) {
  const [query, setQuery] = useState('')
  const [params, setParams] = useSearchParams()
  const requestedCategory = params.get('category') || ''
  const category = visible(catalog.categories).some(item => item.id === requestedCategory) ? requestedCategory : ''
  const pageSize = Number.isInteger(catalog.pageSize) && catalog.pageSize > 0 ? catalog.pageSize : 6
  const [count, setCount] = useState(pageSize)
  const term = query.trim().toLowerCase()
  const matches = products.filter(product => (!category || product.category === category) &&
    [product.name, product.code, categoryName(product.category), shown(product.description) ? product.description.html : '']
      .filter(Boolean).join(' ').toLowerCase().includes(term))
  return <section id={section.id} className="section wrap">
    <h2>{section.title}</h2><Copy block={section.copy} />
    <div className="filters">
      <label>{labels.search}<input type="search" value={query} placeholder={labels.placeholder} onChange={event => { setQuery(event.target.value); setCount(pageSize) }} /></label>
      <label>{labels.category}<select value={category} onChange={event => { setParams(event.target.value ? { category: event.target.value } : {}, { replace: true }); setCount(pageSize) }}>
        <option value="">{labels.all}</option>
        {visible(catalog.categories).map(item => <option key={item.id} value={item.id}>{item.label}</option>)}
      </select></label>
    </div>
    <p className="results" aria-live="polite">{matches.length ? labels.results.replace('{count}', matches.length) : labels.empty}</p>
    <div className="grid">{matches.slice(0, count).map(product => <ProductCard key={product.id} product={product} />)}</div>
    {matches.length > count && shown(labels.more) && <button className="button load-more" onClick={() => setCount(count + pageSize)}>{labels.more.label}</button>}
  </section>
}

function Detail({ product }) {
  const related = products.filter(item => item.id !== product.id && item.category === product.category).slice(0, 3)
  const images = visible(product.images)
  const specs = visible(product.specifications)
  const features = visible(product.features)
  return <><Seo entry={{ seo: shown(product.seo) ? product.seo : { status: 1, title: product.name + ' | ' + global.brand, image: images[0], description: categoryName(product.category) + ' | ' + global.brand } }} />
    <Breadcrumbs label={product.name} parent={{ ...labels.back, href: catalog.path }} />
    <section className="section wrap detail">
      {images.length > 0 && <div className="product-gallery">{images.map((image, i) => <Picture key={asset(image) + '-' + i} image={image} className="section-image" />)}</div>}
      <div><p className="eyebrow">{categoryName(product.category)}</p><h1>{product.name}</h1>
      {product.code && <p>{labels.code} {product.code}</p>}
      <Copy block={product.description} />
      {specs.length > 0 && <><h2>{labels.specifications}</h2><dl>{specs.map(item => <div key={item.label}><dt>{item.label}</dt><dd>{item.value}</dd></div>)}</dl></>}
      {features.length > 0 && <><h2>{labels.features}</h2><ul>{features.map(item => <li key={item.text}>{item.text}</li>)}</ul></>}
      <div className="actions"><Action item={labels.enquire} /><Action item={{ ...labels.back, href: catalog.path }} className="text-link" /></div>
      </div>
    </section>
    {related.length > 0 && shown(labels.related) && <section className="section muted"><div className="wrap"><h2>{labels.related.label}</h2>
      <div className="grid">{related.map(item => <ProductCard key={item.id} product={item} />)}</div></div></section>}
  </>
}

export default function Catalog({ productId, section }) {
  if (!shown(catalog) || !pageAt(catalog.path)) return productId ? <Missing /> : null
  if (!productId) return <Listing section={section} />
  const product = products.find(item => item.id === productId)
  return product ? <Detail product={product} /> : <Missing />
}

