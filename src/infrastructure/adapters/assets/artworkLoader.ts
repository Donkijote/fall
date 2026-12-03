/** Shared decoded artwork cache. Only successful loads are retained. */
export function createArtworkLoader({
  fetchImage = (url: string, signal: AbortSignal, cache: RequestCache) =>
    fetch(url, { signal, cache }),
  decode = async (blob: Blob, signal: AbortSignal) => {
    signal.throwIfAborted();
    const url = URL.createObjectURL(blob);
    const image = new Image();
    const abort = () => {
      image.src = "";
      URL.revokeObjectURL(url);
    };
    signal.addEventListener("abort", abort, { once: true });
    try {
      image.src = url;
      await image.decode();
      signal.throwIfAborted();
      return image;
    } catch (error) {
      URL.revokeObjectURL(url);
      throw error;
    } finally {
      signal.removeEventListener("abort", abort);
    }
  },
  concurrency = 4,
  timeout = 12000,
  now = Date.now,
  wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms)),
} = {}) {
  const loaded = new Map<string, HTMLImageElement>();
  const failed = new Set<string>();
  const pending = new Map<string, Promise<HTMLImageElement>>();
  const queue: (() => void)[] = [];
  let active = 0;
  let blockedUntil = 0;

  async function slot<T>(work: () => Promise<T>): Promise<T> {
    if (active >= concurrency) await new Promise<void>((resolve) => queue.push(resolve));
    else active++;
    try {
      return await work();
    } finally {
      const next = queue.shift();
      if (next) next();
      else active--;
    }
  }

  function load(url: string): Promise<HTMLImageElement> {
    const image = loaded.get(url);
    if (image) return Promise.resolve(image);
    const existing = pending.get(url);
    if (existing) return existing;
    const expires = now() + 60000;
    const request = slot(async () => {
      for (let attempt = 0; attempt < 2; attempt++) {
        if (now() >= expires) throw new Error("Artwork batch timed out.");
        if (now() < blockedUntil)
          throw new Error("Artwork delivery is busy. Please try again later.");
        const controller = new AbortController();
        let timer: ReturnType<typeof setTimeout> | undefined;
        let retryable = true;
        try {
          const image = await Promise.race([
            (async () => {
              const response = await fetchImage(
                url,
                controller.signal,
                attempt > 0 || failed.has(url) ? "reload" : "force-cache",
              );
              if (response.status === 429 || response.status === 503) {
                const value = response.headers.get("Retry-After");
                const seconds = value === null || value.trim() === "" ? NaN : Number(value);
                const delay = Number.isFinite(seconds)
                  ? Math.max(0, seconds * 1000)
                  : Math.max(0, Date.parse(value ?? "") - now());
                // A shared cooldown also prevents queued assets and manual retry storms.
                blockedUntil = Math.max(
                  blockedUntil,
                  now() + (Number.isFinite(delay) ? delay : 5000),
                );
              }
              retryable = response.status >= 500;
              if (!response.ok) throw new Error(`Artwork request failed (${response.status}).`);
              if (!response.headers.get("Content-Type")?.startsWith("image/"))
                throw new Error("Artwork response was not an image.");
              return decode(await response.blob(), controller.signal);
            })(),
            new Promise<never>((_, reject) => {
              timer = setTimeout(
                () => {
                  controller.abort();
                  reject(new Error("Artwork request timed out."));
                },
                Math.min(timeout, Math.max(1, expires - now())),
              );
            }),
          ]);
          failed.delete(url);
          loaded.set(url, image);
          return image;
        } catch (error) {
          clearTimeout(timer);
          if (!retryable || attempt === 1 || now() < blockedUntil) throw error;
          await wait(500 + Math.random() * 250);
        } finally {
          clearTimeout(timer);
        }
      }
      throw new Error("Artwork unavailable.");
    });
    pending.set(url, request);
    void request
      .finally(() => pending.delete(url))
      .catch(() => {
        failed.add(url);
      });
    return request;
  }

  return { load, get: (url: string) => loaded.get(url) };
}

export const artworkLoader = createArtworkLoader();

// Successful object URLs live with the decoded cache for this document's lifetime.
// Rendering them avoids a second HTTP request/revalidation after readiness succeeds.
export function artworkSource(url: string) {
  return artworkLoader.get(url)?.src || url;
}
