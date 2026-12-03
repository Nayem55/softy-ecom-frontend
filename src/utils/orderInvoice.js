import { jsPDF } from 'jspdf'

const small = 'Zero One Two Three Four Five Six Seven Eight Nine Ten Eleven Twelve Thirteen Fourteen Fifteen Sixteen Seventeen Eighteen Nineteen'.split(' ')
const tens = 'Zero Ten Twenty Thirty Forty Fifty Sixty Seventy Eighty Ninety'.split(' ')

function words(value) {
  if (value < 20) return small[value]
  if (value < 100) return [tens[Math.floor(value / 10)], value % 10 && words(value % 10)].filter(Boolean).join(' ')
  const [size, name] = [[1e7, 'Crore'], [1e5, 'Lakh'], [1000, 'Thousand'], [100, 'Hundred']].find(([size]) => value >= size)
  return [words(Math.floor(value / size)), name, value % size && words(value % size)].filter(Boolean).join(' ')
}

const money = value => Number(value ?? 0).toFixed(2)
const invoiceNumber = order => order.orderNumber || order.orderId || String(order._id ?? '').slice(-8).toUpperCase()
const bangladesh = { timeZone: 'Asia/Dhaka' }

export function createOrderInvoice(order, logo, sourceUrl = '') {
  const doc = new jsPDF({ unit: 'pt', format: [595.32, 841.92], compress: true, putOnlyUsedFonts: true })
  const pt = value => value * 595.32 / 849
  const text = (value, x, y, { bold = false, size = 14, align = 'left', font = 'helvetica' } = {}) => {
    doc.setFont(font, bold ? 'bold' : 'normal').setFontSize(pt(size))
    doc.text(String(value ?? ''), pt(x), pt(y), { align })
  }
  const split = (value, width) => {
    doc.setFont('helvetica', 'normal').setFontSize(pt(14))
    return doc.splitTextToSize(String(value ?? ''), pt(width))
  }
  const line = (x, y, right, bottom = y) => doc.line(pt(x), pt(y), pt(right), pt(bottom))
  const edges = [40, 82, 451, 545, 639, 696, 742, 808]
  const address = order.shippingAddress || order.shippingInfo || order.address || {}
  const customer = order.user || {}
  const items = (order.items || order.orderItems || []).map(item => ({
    name: item.name || item.product?.name || 'Product',
    qty: Number(item.quantity ?? item.qty ?? 0),
    free: Number(item.freeQty ?? 0),
    price: Number(item.price ?? item.product?.price ?? 0),
    tp: item.tradePrice ?? item.tp,
  }))
  const subtotal = Number(order.subtotal ?? items.reduce((sum, item) => sum + item.qty * item.price, 0))
  const discount = Number(order.discount ?? order.couponDiscount ?? 0)
  const delivery = Number(order.deliveryCharge ?? order.shippingCost ?? 0)
  const total = Number(order.total ?? order.totalAmount ?? (subtotal - discount + delivery))
  const number = invoiceNumber(order)
  const date = order.createdAt ? new Date(order.createdAt).toLocaleDateString('en-CA', bangladesh) : ''
  doc.setProperties({ title: `Invoice - ${number}` })
  doc.setLineWidth(pt(0.7)).setDrawColor(45)

  function header() {
    doc.addImage(logo, 'PNG', pt(50), pt(49), pt(230), pt(86.5))
    text("GLOBAL COSMETICS LINE'S", 552, 62, { size: 24, bold: true, align: 'center' })
    ;['64/68,North kamalapur, Dhaka-1217', 'Contact : 01911238421', 'E-mail : globalcosmeticslines@gmail.com', 'www.globalcosmeticslines.com'].forEach((value, index) => text(value, 552, 87 + index * 19, { align: 'center' }))
    text('INVOICE', 424, 180, { size: 20, bold: true, align: 'center' })
    text('Order No', 635, 206, { bold: true, align: 'right' })
    text(':', 650, 206)
    text(number, 808, 206, { align: 'right' })
    text('Date', 635, 228, { bold: true, align: 'right' })
    text(':', 650, 228)
    text(date, 808, 228, { align: 'right' })
    let y = 206
    for (const [label, value] of [
      ['Customer ID', order.customerId || customer.customerId || (typeof order.user === 'string' ? order.user : customer._id)],
      ['Customer Name', address.name || order.customerName || customer.name],
      ['Address', [address.street || address.address, address.city, address.division, address.zip || address.postalCode].filter(Boolean).join(', ')],
      ['Area', [address.area, address.district].filter(Boolean).join(', ')],
      ['Contact Number', address.phone || order.phone || customer.phone],
    ]) {
      const lines = split(value, 270)
      text(label, 40, y, { bold: true })
      text(':', 200, y)
      lines.forEach((entry, index) => text(entry, 214, y + index * 16))
      y += 22 + Math.max(0, lines.length - 1) * 16
    }
    return y - 13
  }

  function row(y, height, values, headings = false) {
    edges.forEach(x => line(x, y, x, y + height))
    line(edges[0], y, edges.at(-1))
    line(edges[0], y + height, edges.at(-1))
    values.forEach((value, i) => {
      const align = headings || [0, 4, 5].includes(i) ? 'center' : i === 1 ? 'left' : 'right'
      const x = align === 'center' ? (edges[i] + edges[i + 1]) / 2 : align === 'left' ? edges[i] + 7 : edges[i + 1] - 7
      const lines = Array.isArray(value) ? value : [value]
      lines.forEach((entry, index) => text(entry, x, y + (headings ? (lines.length > 1 ? 19 : 28) : 16) + index * 16, { align, bold: headings }))
    })
    return y + height
  }
  const tableHeading = y => row(y, 45, ['SL', 'Description', 'TP', 'DP Price', 'Qty', ['Total', 'Qty'], 'Amount'], true)
  let y = tableHeading(header())
  items.forEach((item, index) => {
    const description = split(item.name, 355)
    const height = 22 + (description.length - 1) * 16
    if (y + height > 1120) { doc.addPage(); y = tableHeading(45) }
    y = row(y, height, [index + 1, description, item.tp == null ? '' : money(item.tp), money(item.price), `${item.qty}+${item.free}`, item.qty + item.free, money(item.qty * item.price)])
  })

  const comments = split(order.comments || order.notes || address.notes || '', 675)
  if (y + 275 + comments.length * 16 > 1160) { doc.addPage(); y = 50 }
  const qty = items.reduce((sum, item) => sum + item.qty, 0)
  const free = items.reduce((sum, item) => sum + item.free, 0)
  text('Total', 340, y + 15, { bold: true, align: 'center' })
  text(`${qty}+${free}`, 668, y + 15, { bold: true, align: 'center' })
  text(qty + free, 720, y + 15, { bold: true, align: 'center' })
  y += 22
  const totals = [['Total', subtotal], ['Commision DB% (-)', discount]]
  if (delivery) totals.push(['Delivery charge', delivery])
  totals.push(['Net Total', total])
  for (const [label, value] of totals) {
    doc.rect(pt(466), pt(y), pt(342), pt(29))
    line(678, y, 678, y + 29)
    text(`${label} :`, 476, y + 19, { bold: true })
    text(money(value), 800, y + 19, { align: 'right' })
    y += 29
  }
  y += 23
  text('Comments:', 40, y, { bold: true })
  comments.forEach((entry, index) => text(entry, 121, y + index * 16))
  y += 20 + Math.max(0, comments.length - 1) * 16
  const paisa = Math.round(Math.abs(total) * 100)
  const inWords = `${total < 0 ? 'Minus ' : ''}${words(Math.floor(paisa / 100))} taka${paisa % 100 ? ` and ${words(paisa % 100)} paisa` : ''} only.`
  text('In Word :', 40, y, { bold: true })
  const wordLines = split(inWords, 690)
  wordLines.forEach((entry, index) => text(entry, 104, y + index * 16))
  y += (wordLines.length - 1) * 16
  doc.setDrawColor(170)
  line(104, y + 3, 798)
  y += 80
  ;['Check By', 'Received by', 'Authorized'].forEach((label, index) => {
    const x = [40, 317, 594][index]
    line(x, y, x + 215)
    text(label, x + 107.5, y + 20, { bold: true, align: 'center' })
  })

  const pages = doc.getNumberOfPages()
  for (let page = 1; page <= pages; page++) {
    doc.setPage(page)
    text(`Invoice - ${number}`, 2, 12, { font: 'times' })
    if (sourceUrl) text(sourceUrl, 847, 12, { font: 'times', align: 'right' })
    text(`${page} of ${pages}`, 2, 1197, { font: 'times' })
    text(new Date().toLocaleString('en-US', bangladesh), 847, 1197, { font: 'times', align: 'right' })
  }
  return doc
}

export async function downloadOrderInvoice(order) {
  const response = await fetch('/brand/gcl-invoice-logo.png')
  if (!response.ok) throw new Error('Invoice logo could not be loaded')
  const logo = new Uint8Array(await response.arrayBuffer())
  createOrderInvoice(order, logo, `${window.location.origin}/admin/orders`)
    .save(`Invoice-${invoiceNumber(order).replace(/[^a-z0-9_-]/gi, '-')}.pdf`)
}
