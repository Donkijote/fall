import { singPlacement } from "./singPlacement";

test.each([
  [568, 320],
  [667, 375],
  [844, 390],
  [932, 430],
  [1024, 768],
  [1180, 820],
  [1366, 1024],
  [1280, 720],
  [1440, 900],
  [1920, 1080],
])("contains Pair and Patrol and leaves the declaring seat visible at %i × %i", (width, height) => {
  const seats = [
    { left: 8, right: 148, top: height / 2 - 20, bottom: height / 2 + 20 },
    { left: width - 148, right: width - 8, top: height / 2 - 20, bottom: height / 2 + 20 },
    { left: width / 2 - 70, right: width / 2 + 70, top: height * 0.2, bottom: height * 0.2 + 40 },
    { left: width / 2 - 70, right: width / 2 + 70, top: height * 0.85, bottom: height * 0.85 + 40 },
  ];
  for (const geometry of [
    { aspectRatio: 0.8, maxWidth: 304 },
    { aspectRatio: 4 / 3, maxWidth: 360 },
  ]) {
    for (const seat of seats) {
      const result = singPlacement({ width, height }, seat, geometry);
      expect(result.left).toBeGreaterThanOrEqual(8);
      expect(result.top).toBeGreaterThanOrEqual(8);
      expect(result.left + result.width).toBeLessThanOrEqual(width - 8);
      expect(result.top + result.height).toBeLessThanOrEqual(height - 8);
      expect(result.left >= seat.right || result.left + result.width <= seat.left).toBe(true);
      expect(result.width / result.height).toBeCloseTo(geometry.aspectRatio);
    }
  }
});
