export const MAX_PHOTO_BYTES = 20 * 1024 * 1024;
const DATABASE = 'nucita-personal-photos-v1';
const STORE = 'photos';
const KEY = 'anniversary-2026';

export function validatePhoto(file) {
  if (!file || !file.size || (file.type && !/^image\/(jpeg|png|webp|avif|heic|heif)$/i.test(file.type))) throw new Error('photoInvalid');
  if (file.size > MAX_PHOTO_BYTES) throw new Error('photoTooLarge');
}

export function photoDimensions(width, height, longest = 1600) {
  if (!(width > 0 && height > 0)) throw new Error('photoInvalid');
  const scale = Math.min(1, longest / Math.max(width, height));
  return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) };
}

// Re-encode the selected image: keep its full composition and remove EXIF/GPS.
export async function preparePhoto(file) {
  validatePhoto(file);
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const size = photoDimensions(image.naturalWidth, image.naturalHeight);
    const canvas = document.createElement('canvas');
    Object.assign(canvas, size);
    const context = canvas.getContext('2d');
    if (!context) throw new Error('photoInvalid');
    context.fillStyle = '#fff8eb';
    context.fillRect(0, 0, size.width, size.height);
    context.drawImage(image, 0, 0, size.width, size.height);
    const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', .88));
    if (!blob) throw new Error('photoInvalid');
    return blob;
  } catch (error) {
    throw new Error(error.message === 'photoTooLarge' ? 'photoTooLarge' : 'photoInvalid');
  } finally { URL.revokeObjectURL(url); }
}

export function createPhotoStore(indexedDB = globalThis.indexedDB) {
  async function run(mode, action) {
    if (!indexedDB) throw new Error('photoStorageError');
    const db = await new Promise((resolve, reject) => {
      const request = indexedDB.open(DATABASE, 1);
      let blocked = false;
      request.onupgradeneeded = () => request.result.createObjectStore(STORE);
      request.onerror = () => reject(new Error('photoStorageError'));
      request.onblocked = () => { blocked = true; reject(new Error('photoStorageError')); };
      request.onsuccess = () => blocked ? request.result.close() : resolve(request.result);
    });
    return new Promise((resolve, reject) => {
      let result;
      try {
        const transaction = db.transaction(STORE, mode);
        const request = action(transaction.objectStore(STORE));
        request.onsuccess = () => { result = request.result; };
        transaction.oncomplete = () => { db.close(); resolve(result); };
        transaction.onabort = transaction.onerror = () => { db.close(); reject(new Error('photoStorageError')); };
      } catch { db.close(); reject(new Error('photoStorageError')); }
    });
  }
  return {
    async load() { const blob = await run('readonly', store => store.get(KEY)); return blob instanceof Blob && blob.type === 'image/jpeg' ? blob : null; },
    async save(blob) {
      if (!(blob instanceof Blob) || blob.type !== 'image/jpeg' || !blob.size || blob.size > MAX_PHOTO_BYTES) throw new Error('photoInvalid');
      await run('readwrite', store => store.put(blob, KEY));
    },
  };
}
