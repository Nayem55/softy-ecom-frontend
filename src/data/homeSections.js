export const PRODUCT_SECTIONS = [
  { key: 'featured', label: 'Featured Products', flag: 'isFeatured', eyebrow: 'Softy picks' },
  { key: 'trending', label: 'Trending Now', flag: 'isTrending', eyebrow: 'Popular right now' },
  { key: 'bestSellers', label: 'Best Sellers', flag: 'isBestSeller', eyebrow: 'Softy favorites', heading: 'Best sellers for everyday care.' },
  { key: 'newArrivals', label: 'New Arrivals', flag: 'isNew', eyebrow: 'New to Softy' },
]

export const HOME_PRODUCTS_PER_SECTION = 4

export function distributeHomepageProducts(sections) {
  const assignedSections = new Map()

  function assignProduct(section, visited = new Set()) {
    const available = section.products.find(({ _id }) => !visited.has(_id) && !assignedSections.has(_id))
    if (available) {
      assignedSections.set(available._id, section)
      return true
    }

    // If a section has no free option, move a shared product's current section to another eligible product.
    for (const { _id } of section.products) {
      const current = assignedSections.get(_id)
      if (visited.has(_id) || current === section) continue
      visited.add(_id)
      if (assignProduct(current, visited)) {
        assignedSections.set(_id, section)
        return true
      }
    }
    return false
  }

  // Give each section a turn before filling the next slot in any section.
  for (let slot = 0; slot < HOME_PRODUCTS_PER_SECTION; slot++) {
    for (const section of sections) assignProduct(section)
  }

  return sections.map(section => ({
    ...section,
    products: section.products.filter(({ _id }) => assignedSections.get(_id) === section),
  })).filter(section => section.products.length > 0)
}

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
