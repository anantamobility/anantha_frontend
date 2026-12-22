const CHUNK_RELOAD_KEY = "ananta.ops.chunk-reload";

/** Why: stale tabs request hashed chunks deleted by the next Vercel deploy. */
export function isChunkLoadError(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error);
  return (
    message.includes("Failed to fetch dynamically imported module") ||
    message.includes("error loading dynamically imported module") ||
    message.includes("Importing a module script failed")
  );
}

export function reloadOnceForStaleChunk(): boolean {
  try {
    if (sessionStorage.getItem(CHUNK_RELOAD_KEY) === "1") {
      return false;
    }
    sessionStorage.setItem(CHUNK_RELOAD_KEY, "1");
  } catch {
    // sessionStorage can throw in private mode; still attempt one reload.
  }
  window.location.reload();
  return true;
}

export function clearChunkReloadFlag(): void {
  try {
    sessionStorage.removeItem(CHUNK_RELOAD_KEY);
  } catch {
    // Ignore storage access failures; Reload still refreshes the document.
  }
}

export function registerChunkLoadRecovery(): void {
  window.addEventListener("vite:preloadError", (event) => {
    // Why: preventDefault only when the document is about to unload; otherwise React.lazy can hang in Suspense.
    if (reloadOnceForStaleChunk()) {
      event.preventDefault();
    }
  });
}
