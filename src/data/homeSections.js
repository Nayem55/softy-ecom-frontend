export const PRODUCT_SECTIONS = [
  { key: 'featured', label: 'Featured Products', flag: 'isFeatured', eyebrow: 'Softy picks' },
  { key: 'trending', label: 'Trending Now', flag: 'isTrending', eyebrow: 'Popular right now' },
  { key: 'bestSellers', label: 'Best Sellers', flag: 'isBestSeller', eyebrow: 'Softy favorites', heading: 'Best sellers for everyday care.' },
  { key: 'newArrivals', label: 'New Arrivals', flag: 'isNew', eyebrow: 'New to Softy' },
]

export const HOME_SECTIONS = [
  { key: 'hero', label: 'Hero and banner slider', description: 'Show the homepage banner slider or hero.' },
  { key: 'trust', label: 'Store highlights', description: 'Show the product and delivery highlights.' },
  { key: 'shopByNeed', label: 'Shop by Need', description: 'Show the category tiles.' },
  ...PRODUCT_SECTIONS,
  { key: 'promo', label: 'Promotion', description: 'Show the homepage promotion when an image is configured.' },
]

export const PROMO_DEFAULTS = {
  eyebrow: 'Gentle care, real results',
  buttonText: 'Explore products',
  buttonLink: '/shop',
}
