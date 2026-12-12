import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import API from '../../api/axios'
import ProductCard from '../../components/common/ProductCard'
import SEO from '../../components/common/SEO'
import { catalogItems } from '../../data/apiCatalog'
import { PRODUCT_SECTIONS } from '../../data/homeSections'

export default function Shop() {
  const [params, setParams] = useSearchParams(); const [products, setProducts] = useState([]); const [categories, setCategories] = useState([]); const [status, setStatus] = useState('loading')
  const selected = params.get('category') || ''; const selectedBrand = params.get('brand') || ''; const query = params.get('search') || ''
  const flagQuery = PRODUCT_SECTIONS.filter(({ flag }) => params.get(flag) === 'true').map(({ flag }) => `${flag}=true`).join('&')
  useEffect(() => {
    const controller = new AbortController()
    const loadPage = page => API.get(`/products?limit=100&page=${page}${flagQuery ? `&${flagQuery}` : ''}`, { signal: controller.signal })
    setStatus('loading')
    loadPage(1).then(async ({ data }) => {
      const pages = flagQuery ? Number(data.pages) || 1 : 1
      const remaining = await Promise.all(Array.from({ length: pages - 1 }, (_, index) => loadPage(index + 2)))
      const catalog = [data, ...remaining.map(response => response.data)].map(result => catalogItems(result, 'products'))
      if (catalog.some(items => !items)) throw new Error('Invalid product response')
      if (controller.signal.aborted) return
      setProducts(catalog.flat())
      setStatus('ready')
    }).catch(() => { if (!controller.signal.aborted) setStatus('error') })
    return () => controller.abort()
  }, [flagQuery])
  useEffect(() => {
    API.get('/categories')
      .then(({ data }) => setCategories(catalogItems(data, 'categories') || []))
      .catch(() => {})
  }, [])
  const selectedCategory = useMemo(() => categories.find((category) => category.slug === selected || String(category._id) === selected), [categories, selected])
  const display = useMemo(() => {
    const selectedKeys = new Set([selected, selectedCategory?.slug, selectedCategory?._id?.toString()].filter(Boolean))
    const matchesCategory = (product) => {
      if (!selected) return true
      const productKeys = [product.category, ...(product.categories || [])]
        .flatMap((category) => typeof category === 'object' ? [category?._id, category?.slug] : [category])
        .filter(Boolean)
        .map(String)
      return productKeys.some((key) => selectedKeys.has(key))
    }
    const matchesBrand = (product) => !selectedBrand || [product.brand?._id, product.brand?.slug, product.brand].filter(Boolean).map(String).includes(selectedBrand)
    return products.filter((product) => matchesCategory(product) && matchesBrand(product) && (!query || `${product.name} ${product.description} ${(product.concerns || []).join(' ')}`.toLowerCase().includes(query.toLowerCase())))
  }, [products, selected, selectedBrand, selectedCategory, query])
  const choose = (slug) => {
    const next = new URLSearchParams(params)
    if (slug) next.set('category', slug)
    else next.delete('category')
    setParams(next)
  }
  return <><SEO title="Shop skincare"/><section className="softy-shop-hero"><div className="softy-shell"><span className="softy-eyebrow">Softy skincare</span><h1>Everyday care for real life.</h1><p className="softy-note">Simple, gentle products selected around the way you care for your skin.</p></div></section><div className="softy-shell softy-shop-layout"><aside className="softy-filters"><h3>Categories</h3><button className={`softy-filter-button ${!selected?'active':''}`} onClick={() => choose('')}>All products</button>{categories.map(category => <button className={`softy-filter-button ${selected === category.slug || selected === category._id ? 'active':''}`} onClick={() => choose(category.slug || category._id)} key={category._id}>{category.name}</button>)}</aside><section>{status === 'loading' ? <p className="softy-note">Loading the latest collection…</p> : status === 'error' ? <div className="softy-empty"><strong>We can’t load products right now.</strong><p>Please refresh the page and try again.</p></div> : <><div className="softy-shop-meta"><strong>{display.length} products</strong><span className="softy-note">{query ? `Results for “${query}”` : 'Care chosen for your routine'}</span></div>{display.length ? <div className="softy-product-grid">{display.map(product => <ProductCard key={product._id} product={product}/>)}</div> : <div className="softy-empty">No products match those filters.</div>}</>}</section></div></>
}
