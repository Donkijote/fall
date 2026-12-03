import { createArtworkLoader } from "./artworkLoader";

const image = {} as HTMLImageElement;
const ok = () => new Response(new Blob(["art"]), { headers: { "Content-Type": "image/webp" } });
const decode = vi.fn(async () => image);

afterEach(() => {
  vi.useRealTimers();
  vi.clearAllMocks();
});

test("deduplicates in-flight and successful decoded images", async () => {
  const fetchImage = vi.fn(async () => ok());
  const loader = createArtworkLoader({ fetchImage, decode });
  expect(loader.load("one")).toBe(loader.load("one"));
  expect(await loader.load("one")).toBe(image);
  expect(await loader.load("one")).toBe(image);
  expect(fetchImage).toHaveBeenCalledTimes(1);
  expect(decode).toHaveBeenCalledTimes(1);
});

test("bounds concurrency across distinct callers", async () => {
  const releases: (() => void)[] = [];
  let active = 0;
  let peak = 0;
  const fetchImage = vi.fn(async () => {
    peak = Math.max(peak, ++active);
    await new Promise<void>((resolve) => releases.push(resolve));
    active--;
    return ok();
  });
  const loader = createArtworkLoader({ fetchImage, decode, concurrency: 2 });
  const batch = Promise.all(["a", "b", "c", "d"].map(loader.load));
  expect(fetchImage).toHaveBeenCalledTimes(2);
  for (let i = 0; i < 4; i++) {
    await vi.waitFor(() => expect(releases.length).toBeGreaterThan(0));
    releases.shift()!();
  }
  await batch;
  expect(peak).toBe(2);
});

test.each(["30", new Date(31000).toUTCString()])(
  "respects Retry-After %s across queued loads and manual retries",
  async (retryAfter) => {
    let now = 1000;
    const fetchImage = vi.fn(
      async () => new Response(null, { status: 429, headers: { "Retry-After": retryAfter } }),
    );
    const loader = createArtworkLoader({ fetchImage, decode, concurrency: 1, now: () => now });
    await Promise.allSettled([loader.load("a"), loader.load("b")]);
    await expect(loader.load("a")).rejects.toThrow("busy");
    expect(fetchImage).toHaveBeenCalledTimes(1);
    now = 32000;
    fetchImage.mockImplementation(async () => ok());
    await expect(loader.load("a")).resolves.toBe(image);
  },
);

test("retries transient errors once with backoff and permits explicit recovery", async () => {
  const fetchImage = vi.fn(async (): Promise<Response> => {
    throw new Error("offline");
  });
  const wait = vi.fn(async () => {});
  const loader = createArtworkLoader({ fetchImage, decode, wait });
  await expect(loader.load("a")).rejects.toThrow("offline");
  expect(fetchImage).toHaveBeenCalledTimes(2);
  expect(wait).toHaveBeenCalledOnce();
  fetchImage.mockImplementation(async () => ok());
  await expect(loader.load("a")).resolves.toBe(image);
});

test.each([404, 403, 429])("does not automatically retry HTTP %s", async (status) => {
  const fetchImage = vi.fn(async () => new Response(null, { status }));
  const loader = createArtworkLoader({ fetchImage, decode });
  await expect(loader.load("a")).rejects.toThrow();
  expect(fetchImage).toHaveBeenCalledOnce();
});

test("rejects SPA fallback HTML without decoding it", async () => {
  const loader = createArtworkLoader({
    fetchImage: async () => new Response("<html>", { headers: { "Content-Type": "text/html" } }),
    decode,
  });
  await expect(loader.load("a")).rejects.toThrow("not an image");
  expect(decode).not.toHaveBeenCalled();
});

test("bounds stalled fetch and decode attempts and aborts their fetch signal", async () => {
  vi.useFakeTimers();
  let signal: AbortSignal | undefined;
  const loader = createArtworkLoader({
    fetchImage: async (_, current) => {
      signal = current;
      return ok();
    },
    decode: () => new Promise(() => {}),
    timeout: 100,
  });
  const result = expect(loader.load("a")).rejects.toThrow("timed out");
  await vi.runAllTimersAsync();
  await result;
  expect(signal?.aborted).toBe(true);
});

test("explicit recovery revalidates a previously failed cached response", async () => {
  const fetchImage = vi.fn(async (_url: string, _signal: AbortSignal, _cache: RequestCache) =>
    ok(),
  );
  fetchImage.mockResolvedValueOnce(new Response(null, { status: 404 }));
  const loader = createArtworkLoader({ fetchImage, decode });
  await expect(loader.load("a")).rejects.toThrow();
  await expect(loader.load("a")).resolves.toBe(image);
  expect(fetchImage.mock.calls[0][2]).toBe("force-cache");
  expect(fetchImage.mock.calls[1][2]).toBe("reload");
});
