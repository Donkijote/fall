import { createRequire } from "node:module";
import { OrthographicCamera, Quaternion, Vector3 } from "three";

import type { RapierContext } from "@react-three/rapier";

import {
  counterRadius,
  counterRelease,
  counterThickness,
  counterTiming,
  sampleCounterMotion,
} from "../../../application/counterMotion";
import { frameCounterCamera } from "./counterFraming";
import { createCounterTrace } from "./counterPhysics";

const require = createRequire(import.meta.url);
const rapier = createRequire(require.resolve("@react-three/rapier"))(
  "@dimforge/rapier3d-compat",
) as RapierContext["rapier"];
beforeAll(async () => {
  await rapier.init();
});

test("coordinated paths and real Rapier settling contacts produce repeatable impacts and finite grounded poses", () => {
  const first = createCounterTrace(rapier);
  const second = createCounterTrace(rapier);
  expect(first.samples).toEqual(second.samples);
  expect(first.impacts).toEqual(second.impacts);
  expect(first.impacts.length).toBeGreaterThanOrEqual(3);
  expect(
    first.impacts.every(
      (impact) =>
        impact.time > 0 && impact.time < 2.6 && impact.strength > 0 && impact.strength <= 1,
    ),
  ).toBe(true);
  expect(
    first.samples.every((frame) =>
      frame.every((pose) => [...pose.position, ...pose.quaternion].every(Number.isFinite)),
    ),
  ).toBe(true);
  const last = first.samples.at(-1)!;
  expect(last.every((pose) => pose.position[1] >= 0.055 && Math.abs(pose.position[0]) < 4)).toBe(
    true,
  );
  expect(first.samples[100][0].quaternion).not.toEqual(first.samples[0][0].quaternion);
});

test("enters on the rim with planned travel, then settles under physics", () => {
  const trace = createCounterTrace(rapier);
  for (let index = 0; index < 3; index++) {
    const start = trace.samples[0][index];
    expect(start.position[1]).toBeLessThan(0.5);
    const rim = new Vector3(0, 1, 0).applyQuaternion(new Quaternion(...start.quaternion));
    expect(Math.abs(rim.y)).toBeLessThan(0.25);
    const rolling = trace.samples[Math.round((counterRelease[index] + 0.6) / trace.step)][index];
    expect(
      Math.hypot(rolling.position[0] - start.position[0], rolling.position[2] - start.position[2]),
    ).toBeGreaterThan(0.25);
    expect(trace.samples.at(-1)![index].position[1]).toBeLessThan(0.2);
  }
});

test("keeps every counter inside the full canvas throughout rolling, gathering and downward exit", () => {
  const trace = createCounterTrace(rapier);
  for (const width of [160, 360]) {
    const height = (width * 3) / 4;
    const camera = new OrthographicCamera(-width / 2, width / 2, height / 2, -height / 2, 0.1, 40);
    frameCounterCamera(camera, width);
    const radius = Math.hypot(counterRadius, counterThickness / 2);
    for (let time = 0; time <= counterTiming.end; time += 1 / 120) {
      for (let index = 0; index < 3; index++) {
        if (time < counterRelease[index]) continue;
        const center = new Vector3(...sampleCounterMotion(trace, index, time).position).project(
          camera,
        );
        expect(Math.abs(center.x) + (radius * camera.zoom * 2) / width).toBeLessThan(0.98);
        expect(Math.abs(center.y) + (radius * camera.zoom * 2) / height).toBeLessThan(0.98);
      }
    }
  }
});
