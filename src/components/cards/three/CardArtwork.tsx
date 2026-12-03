import { createContext, useContext, useEffect, useMemo } from "react";
import type { ReactNode } from "react";
import { Cache, CanvasTexture, SRGBColorSpace } from "three";
import type { Texture } from "three";

import { artworkLoader } from "@/infrastructure/adapters/assets/artworkLoader";

import { useTexture } from "@react-three/drei";

import { useDeckArtwork } from "../useDeckArtwork";

// Three's ImageLoader can reuse the same decoded images as the readiness gate.
// This also prevents a second network burst when the first deal mounts its canvas.
function useReadyTextures(urls: string[]) {
  const signature = urls.join("\n");
  useMemo(() => {
    Cache.enabled = true;
    for (const url of signature.split("\n")) {
      const image = artworkLoader.get(url);
      if (image) Cache.add(`image:${url}`, image);
    }
  }, [signature]);
  return useTexture(urls);
}

type CardImage = CanvasImageSource & { width: number; height: number };
const CardArtworkContext = createContext<readonly [Texture, Texture] | null>(null);

// The generated image is the complete card, including its own paper and border.
// Preserve its alpha and proportions; add no inset, paper, frame or overlays.
export function createCardFaceTexture(image: CardImage, resolution = 504) {
  const canvas = document.createElement("canvas");
  canvas.width = resolution;
  canvas.height = Math.round(resolution * (88 / 63));
  // This canvas stages a static texture once, rather than drawing each frame.
  // CPU backing avoids partial canvas-to-WebGL uploads in Android WebView/ANGLE.
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) throw new Error("Card artwork requires a 2D canvas context.");
  context.clearRect(0, 0, canvas.width, canvas.height);
  const scale = Math.min(canvas.width / image.width, canvas.height / image.height);
  const width = image.width * scale;
  const height = image.height * scale;
  context.drawImage(image, (canvas.width - width) / 2, (canvas.height - height) / 2, width, height);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}
export function createCardBackTexture(image: CardImage) {
  return createCardFaceTexture(image, 252);
}
export function CardArtworkProvider({ children }: { children: ReactNode }) {
  const artwork = useDeckArtwork();
  const [art, backArt] = useReadyTextures([artwork.face, artwork.back]);
  const face = useMemo(() => createCardFaceTexture(art.image as HTMLImageElement), [art]);
  const back = useMemo(() => createCardBackTexture(backArt.image as HTMLImageElement), [backArt]);
  useEffect(
    () => () => {
      face.dispose();
      back.dispose();
    },
    [face, back],
  );
  return <CardArtworkContext value={[face, back]}>{children}</CardArtworkContext>;
}
export function useCardArtwork() {
  const textures = useContext(CardArtworkContext);
  if (!textures) throw new Error("Card meshes must be inside CardArtworkProvider.");
  return textures;
}
export function useCardFaceTextures(urls: string[], resolution = 504) {
  const artwork = useReadyTextures(urls);
  const signature = urls.join("\n");
  const faces = useMemo(
    () =>
      new Map(
        signature
          .split("\n")
          .map((url, index) => [
            url,
            createCardFaceTexture(artwork[index].image as HTMLImageElement, resolution),
          ]),
      ),
    [signature, artwork, resolution],
  );
  useEffect(
    () => () => {
      for (const face of faces.values()) face.dispose();
    },
    [faces],
  );
  return faces;
}
