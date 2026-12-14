import { PALAWAN_SPOTS } from '../data/palawanData';
import { PalawanSpot } from '../types/palawan';

const DB_NAME = 'palawan_escape_catalog_db';
const STORE_NAME = 'catalog';
const CATALOG_KEY = 'spots_v1';

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function hydrateSpotWithDefaults(spot: PalawanSpot): PalawanSpot {
  const baseline = PALAWAN_SPOTS.find((b) => b.id === spot.id);
  if (!baseline) return spot;
  return {
    ...baseline,
    ...spot,
    bookingLinks: {
      ...baseline.bookingLinks,
      ...spot.bookingLinks,
    },
    socialLinks: {
      ...baseline.socialLinks,
      ...spot.socialLinks,
    },
  };
}

export async function loadSpotsCatalog(): Promise<PalawanSpot[]> {
  try {
    const db = await openDb();
    return await new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const getReq = store.get(CATALOG_KEY);
      getReq.onsuccess = () => {
        const result = getReq.result;
        if (Array.isArray(result) && result.length > 0) {
          resolve((result as PalawanSpot[]).map(hydrateSpotWithDefaults));
        } else {
          resolve(PALAWAN_SPOTS);
        }
      };
      getReq.onerror = () => resolve(PALAWAN_SPOTS);
    });
  } catch {
    return PALAWAN_SPOTS;
  }
}

export async function saveSpotsCatalog(spots: PalawanSpot[]): Promise<void> {
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const putReq = store.put(spots, CATALOG_KEY);
      putReq.onsuccess = () => resolve();
      putReq.onerror = () => reject(putReq.error);
    });
  } catch {
    // Gracefully ignore storage failures in restricted contexts
  }
}

export async function resetSpotsCatalog(): Promise<PalawanSpot[]> {
  await saveSpotsCatalog(PALAWAN_SPOTS);
  return PALAWAN_SPOTS;
}

export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Failed to read media file'));
      }
    };
    reader.onerror = () => reject(reader.error || new Error('File read error'));
    reader.readAsDataURL(file);
  });
}
