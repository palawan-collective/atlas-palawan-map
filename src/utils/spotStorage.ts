import { PALAWAN_SPOTS } from '../data/palawanData';
import { PalawanSpot } from '../types/palawan';
import { sanitizeSpotList } from './validate';

const DB_NAME = 'palawan_escape_catalog_db';
const DB_VERSION = 2;
const STORE_NAME = 'catalog';
const MEDIA_STORE = 'media';
const CATALOG_KEY = 'spots_v1';

/** Media larger than this is rejected outright instead of filling the quota. */
export const MAX_MEDIA_BYTES = 8 * 1024 * 1024; // 8 MB
export const MAX_VIDEO_BYTES = 24 * 1024 * 1024; // 24 MB

export class StorageError extends Error {
  constructor(message: string, readonly cause?: unknown) {
    super(message);
    this.name = 'StorageError';
  }
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new StorageError('This browser does not support IndexedDB.'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
      if (!db.objectStoreNames.contains(MEDIA_STORE)) {
        db.createObjectStore(MEDIA_STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(new StorageError('Could not open local storage.', req.error));
    req.onblocked = () =>
      reject(new StorageError('Another tab is holding the local database open. Close it and retry.'));
  });
}

function hydrateSpotWithDefaults(spot: PalawanSpot): PalawanSpot {
  const baseline = PALAWAN_SPOTS.find((b) => b.id === spot.id);
  if (!baseline) return spot;
  return {
    ...baseline,
    ...spot,
    bookingLinks: { ...baseline.bookingLinks, ...spot.bookingLinks },
    socialLinks: { ...baseline.socialLinks, ...spot.socialLinks },
    verification: { ...baseline.verification, ...spot.verification },
  };
}

export interface CatalogLoadResult {
  spots: PalawanSpot[];
  /** True when stored user data was found (an empty array counts as data). */
  fromStorage: boolean;
  droppedRecords: number;
  warning?: string;
}

/**
 * Loads the catalog from IndexedDB.
 *
 * An empty saved array is honoured (previously it was treated as "nothing
 * saved", so deleting every spot silently restored the defaults).
 */
export async function loadSpotsCatalog(): Promise<CatalogLoadResult> {
  try {
    const db = await openDb();
    const stored = await new Promise<unknown>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const getReq = tx.objectStore(STORE_NAME).get(CATALOG_KEY);
      getReq.onsuccess = () => resolve(getReq.result);
      getReq.onerror = () => reject(getReq.error);
    });
    db.close();

    if (stored === undefined) {
      return { spots: PALAWAN_SPOTS, fromStorage: false, droppedRecords: 0 };
    }

    const parsed = sanitizeSpotList(stored);
    if (!parsed) {
      return {
        spots: PALAWAN_SPOTS,
        fromStorage: false,
        droppedRecords: 0,
        warning: 'Saved catalog was unreadable and has been reset to the default data.',
      };
    }

    return {
      spots: parsed.spots.map(hydrateSpotWithDefaults),
      fromStorage: true,
      droppedRecords: parsed.dropped,
      warning:
        parsed.dropped > 0
          ? `${parsed.dropped} saved ${
              parsed.dropped === 1 ? 'record was' : 'records were'
            } invalid and skipped.`
          : undefined,
    };
  } catch (error) {
    return {
      spots: PALAWAN_SPOTS,
      fromStorage: false,
      droppedRecords: 0,
      warning:
        error instanceof StorageError
          ? error.message
          : 'Local storage is unavailable — changes will not be saved.',
    };
  }
}

/**
 * Persists the catalog. Rejects (instead of silently swallowing) so callers can
 * tell the user their work was not saved.
 */
export async function saveSpotsCatalog(spots: PalawanSpot[]): Promise<void> {
  let db: IDBDatabase;
  try {
    db = await openDb();
  } catch (error) {
    throw error instanceof StorageError
      ? error
      : new StorageError('Could not open local storage.', error);
  }

  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(spots, CATALOG_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error ?? new Error('Transaction aborted'));
    });
  } catch (error) {
    const quotaExceeded =
      error instanceof DOMException &&
      (error.name === 'QuotaExceededError' || error.name === 'NS_ERROR_DOM_QUOTA_REACHED');
    throw new StorageError(
      quotaExceeded
        ? 'Storage is full. Remove an uploaded photo or video, then try again.'
        : 'Could not save to local storage.',
      error
    );
  } finally {
    db.close();
  }
}

export async function resetSpotsCatalog(): Promise<PalawanSpot[]> {
  await saveSpotsCatalog(PALAWAN_SPOTS);
  return PALAWAN_SPOTS;
}

/* -------------------------------------------------------------------------- */
/* Media store — keeps photos/videos out of the catalog record                 */
/* -------------------------------------------------------------------------- */

export async function saveMediaBlob(blob: Blob, filename: string): Promise<string> {
  let db: IDBDatabase;
  try {
    db = await openDb();
  } catch (error) {
    throw new StorageError(
      'Local storage is unavailable, so this file can only be used for this session.',
      error
    );
  }

  const key = `media:${Date.now()}-${filename.replace(/[^\w.-]+/g, '_')}`;
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(MEDIA_STORE, 'readwrite');
      tx.objectStore(MEDIA_STORE).put(blob, key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error ?? new Error('Transaction aborted'));
    });
    return key;
  } catch (error) {
    const quotaExceeded =
      error instanceof DOMException &&
      (error.name === 'QuotaExceededError' || error.name === 'NS_ERROR_DOM_QUOTA_REACHED');
    throw new StorageError(
      quotaExceeded
        ? 'Storage is full. Remove an uploaded photo or video, then try again.'
        : 'Could not store that file locally.',
      error
    );
  } finally {
    db.close();
  }
}

export async function loadMediaObjectUrl(key: string): Promise<string | null> {
  try {
    const db = await openDb();
    const blob = await new Promise<unknown>((resolve, reject) => {
      const tx = db.transaction(MEDIA_STORE, 'readonly');
      const req = tx.objectStore(MEDIA_STORE).get(key);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    db.close();
    if (!(blob instanceof Blob)) return null;
    return URL.createObjectURL(blob);
  } catch {
    return null;
  }
}

export async function deleteMediaBlob(key: string): Promise<void> {
  try {
    const db = await openDb();
    await new Promise<void>((resolve) => {
      const tx = db.transaction(MEDIA_STORE, 'readwrite');
      tx.objectStore(MEDIA_STORE).delete(key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
    db.close();
  } catch {
    // Best-effort cleanup only.
  }
}

/**
 * Legacy helper retained for inline `data:` URLs already stored in existing
 * catalogs. New uploads go through `saveMediaBlob`.
 */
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
