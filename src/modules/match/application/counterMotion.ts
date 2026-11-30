export type CounterPose = {
  position: [number, number, number];
  quaternion: [number, number, number, number];
};
export type CounterImpact = { time: number; strength: number };
export type CounterTrace = {
  step: number;
  samples: CounterPose[][];
  impacts: CounterImpact[];
};
export type CounterClock = { time: number };

export const counterTiming = {
  settle: 2.6,
  align: 3.25,
  gather: 4.2,
  stacked: 5.9,
  exit: 6.5,
  end: 7.3,
} as const;
export const counterRadius = 0.46;
export const counterThickness = 0.15;
export const counterRelease = [0, 0.18, 0.36] as const;
const flat: CounterPose["quaternion"] = [0, 0, 0, 1];
const ease = (value: number) => {
  const t = Math.max(0, Math.min(1, value));
  return t * t * (3 - 2 * t);
};
const pose = (x: number, y: number, z = 0): CounterPose => ({
  position: [x, y, z],
  quaternion: flat,
});

function blend(a: CounterPose, b: CounterPose, t: number): CounterPose {
  const sign =
    a.quaternion.reduce((sum, value, i) => sum + value * b.quaternion[i], 0) < 0 ? -1 : 1;
  const q = a.quaternion.map((value, i) => value * (1 - t) + b.quaternion[i] * sign * t);
  const length = Math.hypot(...q) || 1;
  return {
    position: a.position.map(
      (value, i) => value * (1 - t) + b.position[i] * t,
    ) as CounterPose["position"],
    quaternion: q.map((value) => value / length) as CounterPose["quaternion"],
  };
}

/** Physics owns the drop. Authored, non-overlapping lifts make the row/stack legible. */
export function sampleCounterMotion(trace: CounterTrace, index: number, time: number): CounterPose {
  const last = trace.samples[trace.samples.length - 1][index];
  const row = pose((index - 1) * 1.1, counterThickness / 2);
  let result: CounterPose;
  if (time < counterTiming.settle) {
    const frame = Math.max(0, time / trace.step);
    const first = Math.min(Math.floor(frame), trace.samples.length - 1);
    return blend(
      trace.samples[first][index],
      trace.samples[Math.min(first + 1, trace.samples.length - 1)][index],
      frame - Math.floor(frame),
    );
  }
  if (time < counterTiming.align)
    return blend(
      last,
      row,
      ease((time - counterTiming.settle) / (counterTiming.align - counterTiming.settle)),
    );
  if (time < counterTiming.gather) return row;
  if (index === 0) {
    result = blend(row, pose(0, 0.075), ease((time - 4.2) / 0.55));
  } else if (index === 1) {
    if (time < 4.55) return blend(row, pose(0, 0.75), ease((time - 4.2) / 0.35));
    if (time < 4.8) return pose(0, 0.75);
    const t = Math.max(0, Math.min(1, (time - 4.8) / 0.35));
    result = blend(pose(0, 0.75), pose(0, 0.225), t * t);
  } else {
    if (time < 5.15) return row;
    if (time < 5.35) return blend(row, pose(1.1, 1), ease((time - 5.15) / 0.2));
    if (time < 5.6) return blend(pose(1.1, 1), pose(0, 1), ease((time - 5.35) / 0.25));
    const t = Math.max(0, Math.min(1, (time - 5.6) / 0.3));
    result = blend(pose(0, 1), pose(0, 0.375), t * t);
  }
  if (time > counterTiming.exit) {
    const travel = ease((time - counterTiming.exit) / (counterTiming.end - counterTiming.exit));
    result = {
      ...result,
      position: [
        result.position[0] + travel * 4.8,
        result.position[1],
        result.position[2] + travel * 0.5,
      ],
    };
  }
  return result;
}
