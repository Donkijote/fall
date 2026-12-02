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
  landing: 1.9,
  settle: 2.6,
  align: 3.25,
  gather: 4.2,
  gatherContact: 5.1,
  topLanding: 5.65,
  stacked: 5.9,
  exit: 6.5,
  end: 7.3,
} as const;
export const counterRadius = 0.46;
export const counterThickness = 0.15;
export const counterRelease = [0, 0.12, 0.06] as const;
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

/** Coordinated left / top / right entry. The final short settle belongs to Rapier. */
export function sampleCounterEntry(index: number, time: number): CounterPose {
  const start = [
    [-2.1, -0.3],
    [0, -2.05],
    [2.1, -0.3],
  ][index];
  const targetX = (index - 1) * 1.1;
  const u = Math.max(
    0,
    Math.min(1, (time - counterRelease[index]) / (counterTiming.landing - counterRelease[index])),
  );
  const travel = 1 - (1 - u) ** 2;
  const x = start[0] + (targetX - start[0]) * travel;
  const z = start[1] * (1 - travel);
  // Stay on the rim while the disc rolls about its axle AND its upright
  // plane pirouettes around world-up. Only the last third tips onto a face.
  const fall = ease((u - 0.65) / 0.35);
  const upright = Math.PI / 2 - 0.06;
  const wobble = 0.055 * Math.sin(travel * Math.PI * 6) * (1 - ease((u - 0.5) / 0.15));
  const tilt = upright * (1 - fall) + 0.08 * fall + wobble;
  const direction = index === 2 ? -1 : 1;
  const facing = [0.25, 1.1, -0.25][index];
  const yaw = facing + direction * Math.PI * 2 * travel;
  const spin = direction * Math.PI * 2 * travel - facing * ease(u);
  const a = Math.sin(tilt / 2),
    b = Math.cos(tilt / 2);
  const c = Math.sin(spin / 2),
    d = Math.cos(spin / 2);
  const e = Math.sin(yaw / 2),
    f = Math.cos(yaw / 2);

  return {
    position: [
      x,
      counterRadius * Math.abs(Math.sin(tilt)) +
        (counterThickness / 2) * Math.abs(Math.cos(tilt)) +
        0.008,
      z,
    ],
    quaternion: [
      a * (e * d - f * c),
      b * (f * c + e * d),
      a * (f * d + e * c),
      b * (f * d - e * c),
    ],
  };
}

/** Authored entry paths + physical settle, then a two-below/one-above triangular pile. */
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
  if (index !== 1) {
    result = blend(
      row,
      pose(index === 0 ? -0.48 : 0.48, 0.075, 0.18),
      ease((time - counterTiming.gather) / (counterTiming.gatherContact - counterTiming.gather)),
    );
  } else {
    const lifted = pose(0, 0.9, 0.18);
    if (time < 4.8) return blend(row, lifted, ease((time - counterTiming.gather) / 0.6));
    if (time < counterTiming.gatherContact) return lifted;
    const t = Math.max(
      0,
      Math.min(
        1,
        (time - counterTiming.gatherContact) /
          (counterTiming.topLanding - counterTiming.gatherContact),
      ),
    );
    result = blend(lifted, pose(0, 0.225, 0.18), t * t);
  }
  if (time > counterTiming.exit) {
    const travel = ease((time - counterTiming.exit) / (counterTiming.end - counterTiming.exit));
    result = {
      ...result,
      position: [result.position[0], result.position[1], result.position[2] + travel * 1.8],
    };
  }
  return result;
}
