import productImageWidths from './productImageWidths.json';

const CLOUDINARY_UPLOAD_PATH = '/image/upload/';
const storefrontHosts = new Set(['softyy.globalcosmeticslines.com', 'globalcosmeticslines.com', 'www.globalcosmeticslines.com']);

function localProductPath(source) {
  if (typeof source !== 'string' || !source) return null;
  try {
    const url = new URL(source, 'https://softyy.globalcosmeticslines.com');
    if (!storefrontHosts.has(url.hostname) || url.search) return null;
    const path = decodeURIComponent(url.pathname);
    return Object.hasOwn(productImageWidths, path) ? path : null;
  } catch {
    return null;
  }
}

const localVariant = (path, width) => `/product-images/${path.slice('/products/'.length).split('/').map(encodeURIComponent).join('/')}/${width}.webp`;
const isCloudinaryImage = source => typeof source === 'string' && source.includes('res.cloudinary.com') && source.includes(CLOUDINARY_UPLOAD_PATH);

export function optimizedImageUrl(source, { width, quality = 'auto:eco' } = {}) {
  const path = width && localProductPath(source);
  if (path) {
    const widths = productImageWidths[path];
    const variant = widths.find(candidate => candidate >= width) ?? widths.at(-1);
    return localVariant(path, variant);
  }
  if (!isCloudinaryImage(source)) return source;
  const [prefix, assetPath] = source.split(CLOUDINARY_UPLOAD_PATH);
  const transforms = ['f_auto', `q_${quality}`, width ? `w_${Math.round(width)}` : '', width ? 'c_limit' : ''].filter(Boolean).join(',');
  return `${prefix}${CLOUDINARY_UPLOAD_PATH}${transforms}/${assetPath}`;
}

export function optimizedImageSrcSet(source, widths, options = {}) {
  if (!widths.length) return undefined;
  const path = localProductPath(source);
  if (path) {
    const variants = productImageWidths[path];
    const limit = variants.find(width => width >= Math.max(...widths)) ?? variants.at(-1);
    return variants.filter(width => width <= limit).map(width => `${localVariant(path, width)} ${width}w`).join(', ');
  }
  if (isCloudinaryImage(source)) {
    return widths.map(width => `${optimizedImageUrl(source, { ...options, width })} ${width}w`).join(', ');
  }
}
