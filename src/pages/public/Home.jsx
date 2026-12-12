import { useEffect, useState } from 'react'
import { ArrowRight, Heart, Leaf, ShieldCheck, Truck } from 'lucide-react'
import { Link } from 'react-router-dom'
import API from '../../api/axios'
import ProductCard from '../../components/common/ProductCard'
import SEO from '../../components/common/SEO'
import HeroSlider from '../../components/home/HeroSlider'
import { catalogItems } from '../../data/apiCatalog'
import { distributeHomepageProducts, HOME_PRODUCTS_PER_SECTION, PRODUCT_SECTIONS, PROMO_DEFAULTS } from '../../data/homeSections'
import { optimizedImageUrl } from '../../utils/imageUrl'

export default function Home() {
  const [state, setState] = useState({ settings: null, productSections: [], categories: [], banners: [] })
  const [status, setStatus] = useState('loading')

  useEffect(() => {
    let active = true
    setStatus('loading')
    Promise.allSettled([API.get('/settings'), API.get('/categories'), API.get('/banners')]).then(async ([settings, categories, banners]) => {
      if (!active) return
      if ([settings, categories, banners].every(result => result.status === 'rejected')) { setStatus('error'); return }
      const siteSettings = settings.status === 'fulfilled' ? settings.value.data.settings || {} : {}
      const enabledSections = PRODUCT_SECTIONS.filter(({ key }) => siteSettings.homeSections?.[key] !== false)
      const candidateLimit = HOME_PRODUCTS_PER_SECTION * enabledSections.length
      const productResults = await Promise.allSettled(enabledSections.map(({ flag }) => API.get('/products', { params: { [flag]: true, limit: candidateLimit } })))
      if (!active) return
      setState({
        settings: siteSettings,
        productSections: distributeHomepageProducts(enabledSections.flatMap((section, index) => {
          const result = productResults[index]
          const products = result.status === 'fulfilled' ? catalogItems(result.value.data, 'products') : null
          return products?.length ? [{ ...section, products }] : []
        })),
        categories: categories.status === 'fulfilled' ? catalogItems(categories.value.data, 'categories') || [] : [],
        banners: banners.status === 'fulfilled' ? (catalogItems(banners.value.data, 'banners') || []).filter(banner => banner?.image) : [],
      })
      setStatus('ready')
    })
    return () => { active = false }
  }, [])

  if (status === 'loading') return <div className="softy-shell softy-section"><p className="softy-note">Loading the latest collection…</p></div>
  if (status === 'error') return <div className="softy-shell softy-section"><div className="softy-empty"><strong>We can’t load the collection right now.</strong><p>Please refresh the page and try again.</p></div></div>

  const hero = state.settings?.homeHero || {}
  const promo = { ...PROMO_DEFAULTS, ...state.settings?.promo }
  const showPromoCopy = Boolean(promo.eyebrow || promo.title || promo.description || promo.buttonText)
  const visibility = state.settings?.homeSections || {}

  return <div className="softy-home">
    <SEO />
    {visibility.hero !== false && (state.banners.length ? <HeroSlider banners={state.banners} settings={state.settings?.bannerSlider} /> : <section className="softy-hero">
      {hero.image && <img src={optimizedImageUrl(hero.image, { width: 2000, quality: 'auto:good' })} alt="Softy skincare ritual" />}
      <div className="softy-shell"><div className="softy-hero-copy"><span className="softy-eyebrow">{hero.eyebrow}</span><h1>{hero.title}</h1><p>{hero.description}</p><Link className="softy-button" to={hero.buttonLink || '/shop'}>{hero.buttonText || 'Shop skincare'} <ArrowRight size={17} /></Link></div></div>
    </section>)}
    {visibility.trust !== false && <section className="softy-trust-band"><div className="softy-shell softy-trust"><div><Leaf size={22} />Gentle formulas</div><div><Heart size={22} />Made for daily care</div><div><ShieldCheck size={22} />Authentic products</div><div><Truck size={22} />Delivery across Bangladesh</div></div></section>}
    {visibility.shopByNeed !== false && state.categories.length > 0 && <section className="softy-shell softy-section softy-needs">
      <div className="softy-needs-heading"><div><span className="softy-eyebrow">Shop by need</span><h2>Care made for your routine.</h2></div><div className="softy-needs-intro"><p>Build a routine around what your skin needs today, with a few dependable steps that feel easy to keep.</p><Link className="softy-text-link" to="/shop">All products <ArrowRight size={14} /></Link></div></div>
      <div className="softy-needs-grid">{state.categories.slice(0, 4).map((category) => {
        return <Link className="softy-need" to={`/shop?category=${category.slug || category._id}`} key={category._id}><div className="softy-need-art">{category.image && <img src={optimizedImageUrl(category.image, { width: 560 })} alt="" />}</div><div className="softy-need-copy"><h3>{category.name}</h3>{category.description && <p>{category.description}</p>}<span className="softy-need-link">Explore <ArrowRight size={14} /></span></div></Link>
      })}</div>
    </section>}
    {state.productSections.map(({ key, flag, label, heading, eyebrow, products }) => (
      <section key={key} aria-labelledby={`home-${key}`} className="softy-shell softy-section">
        <div className="softy-section-head">
          <div><span className="softy-eyebrow">{eyebrow}</span><h2 id={`home-${key}`}>{heading || label}</h2></div>
          <Link className="softy-text-link" to={`/shop?${flag}=true`} aria-label={`View all ${label.toLowerCase()}`}>View all <ArrowRight size={14} /></Link>
        </div>
        <div className="softy-product-grid">{products.map(product => <ProductCard key={product._id} product={product} />)}</div>
      </section>
    ))}
    {visibility.promo !== false && promo.image && (
      <section className="softy-shell softy-section pt-0" aria-label="Promotion">
        <div className={`softy-promo${showPromoCopy ? ' softy-promo-with-copy' : ''}`}>
          <img src={optimizedImageUrl(promo.image, { width: 1400, quality: 'auto:good' })} alt={promo.imageAlt || ''} />
          {showPromoCopy && <div className="softy-promo-copy">
            {promo.eyebrow && <span className="softy-eyebrow">{promo.eyebrow}</span>}
            {promo.title && <h2>{promo.title}</h2>}
            {promo.description && <p>{promo.description}</p>}
            {promo.buttonText && <Link className="softy-button" to={promo.buttonLink || '/shop'}>{promo.buttonText} <ArrowRight size={17} /></Link>}
          </div>}
        </div>
      </section>
    )}
  </div>
}
