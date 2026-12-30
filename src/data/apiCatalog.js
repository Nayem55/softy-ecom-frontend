// The catalog API has historically been deployed in both paginated-object and
// plain-array forms. Keep that transport detail at the edge of the app.
export const catalogItems = (payload, key) => {
  if (Array.isArray(payload)) return payload
  if (Array.isArray(payload?.[key])) return payload[key]
  if (Array.isArray(payload?.data)) return payload.data
  if (Array.isArray(payload?.data?.[key])) return payload.data[key]
  return null
}

export async function loadAllProducts(loadPage) {
  const products = []
  let pages = 1
  for (let page = 1; page <= pages; page++) {
    const { data } = await loadPage(page)
    const items = catalogItems(data, 'products')
    if (!items) throw new Error('Invalid product response')
    products.push(...items)
    if (page === 1) pages = Number(data.pages ?? data.totalPages) || 1
  }
  return products
}
