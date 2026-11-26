// MOCK image upload. Resizes the photo in the browser and returns a data URL so it can be
// stored with the mock recipe. Phase 2: upload to the image host (Cloudinary suggested, open)
// and return its URL; keep the same signature and errors.
import { ApiError, simulateRequest } from './mockApi';

const ACCEPTED = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_BYTES = 8 * 1024 * 1024;
const MAX_EDGE = 1000;
const AVATAR_EDGE = 320;

function loadImage(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve(image);
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new ApiError('That file could not be read as an image.', { status: 400, code: 'INVALID_IMAGE' }));
    };
    image.src = url;
  });
}

/**
 * Proposed: POST /api/uploads/recipe-image (multipart "file") -> 201 { url }
 * Errors: 400 INVALID_IMAGE (type), 413 IMAGE_TOO_LARGE (> 8 MB). Signed in only.
 */
export async function uploadRecipeImage(file) {
  return resizeAndStore(file, MAX_EDGE);
}

/** Proposed: POST /api/uploads/avatar (multipart "file") -> 201 { url }. Same rules as recipe photos. */
export async function uploadAvatar(file) {
  return resizeAndStore(file, AVATAR_EDGE);
}

async function resizeAndStore(file, maxEdge) {
  if (!file || !ACCEPTED.includes(file.type)) {
    throw new ApiError('Choose a JPG, PNG or WebP photo.', { status: 400, code: 'INVALID_IMAGE' });
  }
  if (file.size > MAX_BYTES) {
    throw new ApiError('That photo is over 8 MB. Choose a smaller one.', { status: 413, code: 'IMAGE_TOO_LARGE' });
  }
  const image = await loadImage(file);
  const scale = Math.min(1, maxEdge / Math.max(image.width, image.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(image.width * scale);
  canvas.height = Math.round(image.height * scale);
  canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
  await simulateRequest({ latency: [400, 900] });
  return { url: canvas.toDataURL('image/jpeg', 0.8) };
}
