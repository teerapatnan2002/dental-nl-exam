import { lazy } from 'react';

const RELOAD_KEY = 'nl_chunk_reload_ts';
const RELOAD_COOLDOWN_MS = 15000;

export function isChunkLoadError(err) {
  const msg = String(err?.message || err || '');
  return (
    /Failed to fetch dynamically imported module/i.test(msg) ||
    /Importing a module script failed/i.test(msg) ||
    /error loading dynamically imported module/i.test(msg) ||
    /Loading chunk [\d\w-]+ failed/i.test(msg) ||
    /ChunkLoadError/i.test(msg) ||
    /Cannot read properties of undefined \(reading 'default'\)/i.test(msg) ||
    /undefined is not an object \(evaluating '[^']*\.default'\)/i.test(msg)
  );
}

export function triggerStaleChunkReload() {
  try {
    const now = Date.now();
    const last = Number(window.sessionStorage.getItem(RELOAD_KEY) || '0');
    if (now - last > RELOAD_COOLDOWN_MS) {
      window.sessionStorage.setItem(RELOAD_KEY, String(now));
      const url = new URL(window.location.href);
      url.searchParams.set('_v', String(now));
      window.location.replace(url.toString());
      return true;
    }
  } catch {
    // Ignore storage restrictions
  }
  return false;
}

/**
 * React.lazy wrapper resilient to post-deployment stale chunk 404s and Vite's
 * vite:preloadError (which resolves to `undefined` when preventDefault() is called).
 */
export function lazyWithRetry(importer) {
  return lazy(() =>
    Promise.resolve()
      .then(() => importer())
      .then((mod) => {
        if (mod && mod.default) return mod;
        if (triggerStaleChunkReload()) {
          return new Promise(() => {});
        }
        throw new Error('Failed to fetch dynamically imported module (empty module export)');
      })
      .catch((err) => {
        if (isChunkLoadError(err) && triggerStaleChunkReload()) {
          return new Promise(() => {});
        }
        throw err;
      })
  );
}
