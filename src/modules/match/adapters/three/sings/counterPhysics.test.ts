import { createRequire } from "node:module";

import type { RapierContext } from "@react-three/rapier";

import { createCounterTrace } from "./counterPhysics";

const require = createRequire(import.meta.url);
const rapier = createRequire(require.resolve("@react-three/rapier"))(
  "@dimforge/rapier3d-compat",
) as RapierContext["rapier"];
beforeAll(async () => {
  await rapier.init();
});

test("real Rapier gravity, cylindrical contacts and friction produce repeatable impacts and finite grounded poses", () => {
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
