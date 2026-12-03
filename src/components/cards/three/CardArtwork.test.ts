import { Cache, ImageLoader, SRGBColorSpace } from "three";

import { artworkLoader } from "@/infrastructure/adapters/assets/artworkLoader";

import { useTexture } from "@react-three/drei";
import { renderHook } from "@testing-library/react";

import { createCardBackTexture, createCardFaceTexture, useCardFaceTextures } from "./CardArtwork";
vi.mock("@react-three/drei", () => ({ useTexture: vi.fn() }));
afterEach(() => vi.restoreAllMocks());
it("uploads the whole generated face without a second paper, frame or inset", () => {
  const context = { clearRect: vi.fn(), fillRect: vi.fn(), drawImage: vi.fn() };
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(
    context as unknown as CanvasRenderingContext2D,
  );
  const image = Object.assign(document.createElement("img"), { width: 504, height: 704 });
  const texture = createCardFaceTexture(image);
  expect(context.clearRect).toHaveBeenCalledWith(0, 0, 504, 704);
  expect(context.fillRect).not.toHaveBeenCalled();
  expect(context.drawImage).toHaveBeenCalledWith(image, 0, 0, 504, 704);
  expect(texture.colorSpace).toBe(SRGBColorSpace);
  texture.dispose();
});
it("preserves the back's proportions, alpha and sRGB color space", () => {
  const context = { clearRect: vi.fn(), drawImage: vi.fn() };
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(
    context as unknown as CanvasRenderingContext2D,
  );
  const image = Object.assign(document.createElement("img"), { width: 504, height: 704 });
  const texture = createCardBackTexture(image);
  expect(context.drawImage).toHaveBeenCalledWith(image, 0, 0, 252, 352);
  expect(texture.colorSpace).toBe(SRGBColorSpace);
  texture.dispose();
});

it("reuses gate-decoded artwork through Three's actual ImageLoader cache", async () => {
  const image = Object.assign(document.createElement("img"), { width: 504, height: 704 });
  vi.spyOn(artworkLoader, "get").mockReturnValue(image);
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({
    clearRect: vi.fn(),
    drawImage: vi.fn(),
  } as unknown as CanvasRenderingContext2D);
  vi.mocked(useTexture).mockReturnValue([{ image }] as unknown as ReturnType<typeof useTexture>);
  const { result, unmount } = renderHook(() => useCardFaceTextures(["/assets/card.webp"]));
  expect(await new ImageLoader().loadAsync("/assets/card.webp")).toBe(image);
  expect(result.current.has("/assets/card.webp")).toBe(true);
  unmount();
  Cache.clear();
});
