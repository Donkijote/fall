import {
  counterRadius,
  counterThickness,
  counterTiming,
  sampleCounterMotion,
  sampleCounterEntry,
  type CounterTrace,
} from "./counterMotion";

const trace: CounterTrace = {
  step: 1 / 120,
  samples: [[-1.4, 0, 1.4].map((x) => ({ position: [x, 0.075, 0], quaternion: [0, 0, 0, 1] }))],
  impacts: [],
};

test("holds three separate aligned counters before gathering into a two-below/one-above triangular pile", () => {
  expect([0, 1, 2].map((i) => sampleCounterMotion(trace, i, 3.8).position)).toEqual([
    [-1.1, 0.075, 0],
    [0, 0.075, 0],
    [1.1, 0.075, 0],
  ]);
  expect([0, 1, 2].map((i) => sampleCounterMotion(trace, i, 6.1).position)).toEqual([
    [-0.48, 0.075, 0.18],
    [0, 0.225, 0.18],
    [0.48, 0.075, 0.18],
  ]);
  expect(sampleCounterMotion(trace, 2, counterTiming.end).position).toEqual([0.48, 0.075, 1.98]);
});

test("lifts clear of the other counters instead of sliding through them during stacking", () => {
  for (let time = counterTiming.gather; time <= counterTiming.stacked; time += 1 / 120) {
    const poses = [0, 1, 2].map((i) => sampleCounterMotion(trace, i, time));
    for (let first = 0; first < 3; first++)
      for (let second = first + 1; second < 3; second++) {
        const a = poses[first].position,
          b = poses[second].position;
        if (Math.hypot(a[0] - b[0], a[2] - b[2]) < counterRadius * 2 - 0.005) {
          expect(Math.abs(a[1] - b[1])).toBeGreaterThanOrEqual(counterThickness - 0.001);
        }
      }
  }
});

test("rolls and spins upright from left, top and right, then tips flat only at the end", () => {
  const starts = [0, 1, 2].map((index) => sampleCounterEntry(index, 0).position);
  expect(starts[0][0]).toBeLessThan(-2);
  expect(starts[1][0]).toBe(0);
  expect(starts[1][2]).toBeLessThan(-2);
  expect(starts[2][0]).toBeGreaterThan(2);
  for (let index = 0; index < 3; index++) {
    for (let time = 0.15; time < 1.2; time += 0.05) {
      const q = sampleCounterEntry(index, time).quaternion;
      expect(Math.abs(1 - 2 * (q[0] ** 2 + q[2] ** 2))).toBeLessThan(0.13);
    }
    const normals = [0.2, 0.7].map((time) => {
      const [x, y, z, w] = sampleCounterEntry(index, time).quaternion;
      return [2 * (x * y - w * z), 1 - 2 * (x * x + z * z), 2 * (y * z + w * x)];
    });
    // The upright disc changes facing as it spins; it is not just rotating its carving.
    expect(normals[0].reduce((sum, value, axis) => sum + value * normals[1][axis], 0)).toBeLessThan(
      -0.5,
    );
    const landed = sampleCounterEntry(index, counterTiming.landing);
    expect(landed.position[0]).toBeCloseTo((index - 1) * 1.1);
    expect(landed.position[2]).toBeCloseTo(0);
    expect(landed.position[1]).toBeLessThan(0.13);
    expect(1 - 2 * (landed.quaternion[0] ** 2 + landed.quaternion[2] ** 2)).toBeGreaterThan(0.99);
  }
});
