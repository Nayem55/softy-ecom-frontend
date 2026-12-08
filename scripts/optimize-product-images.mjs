import { mkdir, readdir, stat, writeFile } from 'node:fs/promises'
import { join, relative, resolve } from 'node:path'
import sharp from 'sharp'

const originals = resolve('public/products')
const output = resolve('public/product-images')
const widths = [240, 560, 1000, 1440]
const manifest = {}

for (const file of (await readdir(originals, { recursive: true })).sort()) {
  if (!/\.(jpe?g|png|webp)$/i.test(file)) continue
  const source = join(originals, file)
  const originalBytes = (await stat(source)).size
  const metadata = await sharp(source).metadata()
  const sourceWidth = [5, 6, 7, 8].includes(metadata.orientation) ? metadata.height : metadata.width
  const name = relative(originals, source).replaceAll('\\', '/')
  const candidates = [...new Set(widths.map(width => Math.min(width, sourceWidth)))]
  const variants = []
  const destination = join(output, name)
  await mkdir(destination, { recursive: true })

  for (const width of candidates) {
    const image = await sharp(source).rotate().resize({ width, withoutEnlargement: true })
      .webp({ quality: 88, alphaQuality: 100, effort: 5, smartSubsample: true }).toBuffer()
    if (image.length >= originalBytes) continue
    await writeFile(join(destination, `${width}.webp`), image)
    variants.push(width)
  }
  if (variants.length) manifest[`/products/${name}`] = variants
}

await writeFile('src/utils/productImageWidths.json', JSON.stringify(manifest, null, 2) + '\n')
console.log(`Optimized ${Object.keys(manifest).length} product images`)
