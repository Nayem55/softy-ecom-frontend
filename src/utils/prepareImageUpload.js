const MAX_BYTES = 1024 * 1024;
const FORMATS = new Set(['image/jpeg', 'image/png', 'image/webp']);
const ATTEMPTS = [[2048, 0.88], [2048, 0.75], [1600, 0.75], [1200, 0.7], [800, 0.65], [400, 0.6]];

export function prepareBannerUpload(file) {
  if (file.size > 12 * MAX_BYTES) throw new Error('Choose a banner up to 12 MB.');
  return file;
}

export async function prepareImageUpload(file) {
  if (file.size <= MAX_BYTES) return file;
  if (file.type && !FORMATS.has(file.type)) {
    throw new Error('Choose a JPEG, PNG, or WebP image.');
  }

  let bitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new Error('This image could not be opened. Choose a valid JPEG, PNG, or WebP file.');
  }

  const canvas = document.createElement('canvas');
  try {
    const context = canvas.getContext('2d');
    if (!context) throw new Error('This browser could not resize the image.');
    for (const [maxSide, quality] of ATTEMPTS) {
      const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/webp', quality));
      if (blob?.size && blob.size <= MAX_BYTES && FORMATS.has(blob.type)) {
        const extension = blob.type.split('/')[1];
        return new File([blob], file.name.replace(/\.[^.]+$/, '') + '.' + extension, { type: blob.type });
      }
    }
    throw new Error('This image could not be compressed to 1 MB.');
  } finally {
    bitmap.close();
    canvas.width = 0;
    canvas.height = 0;
  }
}
