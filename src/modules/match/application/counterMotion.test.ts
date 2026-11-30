import {
  counterRadius,
  counterThickness,
  counterTiming,
  sampleCounterMotion,
  type CounterTrace,
} from "./counterMotion";

const trace: CounterTrace = {
  step: 1 / 120,
  samples: [[-1.4, 0, 1.4].map((x) => ({ position: [x, 0.075, 0], quaternion: [0, 0, 0, 1] }))],
  impacts: [],
};

test("holds three separate aligned counters before sequentially making a real three-high stack", () => {
  expect([0, 1, 2].map((i) => sampleCounterMotion(trace, i, 3.8).position)).toEqual([
    [-1.1, 0.075, 0],
    [0, 0.075, 0],
    [1.1, 0.075, 0],
  ]);
  expect([0, 1, 2].map((i) => sampleCounterMotion(trace, i, 6.1).position)).toEqual([
    [0, 0.075, 0],
    [0, 0.225, 0],
    [0, 0.375, 0],
  ]);
  expect(sampleCounterMotion(trace, 2, counterTiming.end).position[0]).toBe(4.8);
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
