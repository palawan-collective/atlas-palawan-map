import { useEffect, useState } from 'react';
import { loadMediaObjectUrl } from '../utils/spotStorage';

/**
 * Resolves a media reference to something an `<img>`/`<video>` can render.
 *
 * Stored media is referenced by an IndexedDB key (`mediaKey`); a resolved key
 * is turned into an object URL once and revoked on unmount so long sessions do
 * not leak memory.
 */
export function useMediaSrc(mediaKey: string | undefined, fallbackSrc: string): string {
  const [resolved, setResolved] = useState<string | null>(null);

  useEffect(() => {
    if (!mediaKey) {
      setResolved(null);
      return;
    }
    let active = true;
    let objectUrl: string | null = null;

    void loadMediaObjectUrl(mediaKey).then((url) => {
      if (!active) {
        if (url) URL.revokeObjectURL(url);
        return;
      }
      objectUrl = url;
      setResolved(url);
    });

    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [mediaKey]);

  return resolved ?? fallbackSrc;
}
