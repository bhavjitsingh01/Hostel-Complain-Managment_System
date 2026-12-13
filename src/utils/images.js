// Evidence-photo helpers.
//
// Photos are shrunk in the browser and kept as compact JPEG data URLs, so they
// survive page refreshes. We never store blob: URLs (they die with the page).
// localStorage holds only ~5 MB per site, so each photo is compressed hard.

import { makeId } from './constants';

export const MAX_PHOTOS = 4;
export const MAX_INPUT_BYTES = 10 * 1024 * 1024; // refuse absurdly large originals
export const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const TARGET_BYTES = 180 * 1024;                  // aim for <= ~180 KB per photo
const ATTEMPTS = [
  { side: 1024, quality: 0.72 },
  { side: 900,  quality: 0.62 },
  { side: 760,  quality: 0.55 },
  { side: 640,  quality: 0.5 },
];

function readAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Could not read this file.'));
    reader.readAsDataURL(file);
  });
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('This file is not a readable image.'));
    img.src = src;
  });
}

function draw(img, side, quality) {
  const scale = Math.min(1, side / Math.max(img.naturalWidth, img.naturalHeight));
  const width = Math.max(1, Math.round(img.naturalWidth * scale));
  const height = Math.max(1, Math.round(img.naturalHeight * scale));
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ffffff'; // flatten transparent PNGs onto white
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(img, 0, 0, width, height);
  return { dataUrl: canvas.toDataURL('image/jpeg', quality), width, height };
}

// Returns { id, name, dataUrl, width, height, size } or throws a readable Error.
export async function processPhoto(file) {
  if (!ACCEPTED_TYPES.includes(file.type)) {
    throw new Error(`"${file.name}" is not a JPG, PNG or WebP image.`);
  }
  if (file.size > MAX_INPUT_BYTES) {
    throw new Error(`"${file.name}" is larger than 10 MB. Choose a smaller photo.`);
  }
  const img = await loadImage(await readAsDataUrl(file));
  let result = null;
  for (const { side, quality } of ATTEMPTS) {
    result = draw(img, side, quality);
    if (result.dataUrl.length * 0.75 <= TARGET_BYTES) break;
  }
  return {
    id: makeId('IMG'),
    name: file.name,
    dataUrl: result.dataUrl,
    width: result.width,
    height: result.height,
    size: Math.round(result.dataUrl.length * 0.75),
  };
}

export function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
