import { Euler, Quaternion } from "three";

import type { RapierContext } from "@react-three/rapier";

import {
  counterRadius,
  counterRelease,
  counterThickness,
  counterTiming,
  type CounterPose,
  type CounterTrace,
} from "../../../application/counterMotion";

/** Same Rapier gravity/restitution/friction as the Card playground's PhysicsDrop.
 * Bake the short drop once so seek, speed and replay share one deterministic clock.
 */
export function createCounterTrace(rapier: RapierContext["rapier"]): CounterTrace {
  const step = 1 / 120;
  const world = new rapier.World({ x: 0, y: -9.81, z: 0 });
  const events = new rapier.EventQueue(true);
  try {
    world.timestep = step;
    const floor = world.createCollider(
      rapier.ColliderDesc.cuboid(8, 0.08, 8)
        .setTranslation(0, -0.08, 0)
        .setRestitution(0.25)
        .setFriction(0.7),
    );
    const bodies = [0, 1, 2].map((index) => {
      const direction = index === 2 ? -1 : 1;
      const q = new Quaternion().setFromEuler(new Euler(1.05, index * 0.2, direction * 0.45));
      const body = world.createRigidBody(
        rapier.RigidBodyDesc.dynamic()
          .setTranslation((index - 1) * 1.45, 1.8 + index * 0.14, 0)
          .setRotation(q)
          .setLinvel((1 - index) * 0.45, -0.25, 0)
          .setAngvel({ x: direction * 2.4, y: 1, z: direction * 4 })
          .setLinearDamping(0.35)
          .setAngularDamping(0.45),
      );
      const collider = world.createCollider(
        rapier.ColliderDesc.cylinder(counterThickness / 2, counterRadius)
          .setRestitution(0.3)
          .setFriction(0.65)
          .setActiveEvents(rapier.ActiveEvents.COLLISION_EVENTS),
        body,
      );
      body.setEnabled(index === 0);
      return { body, collider };
    });
    const samples: CounterPose[][] = [];
    const impacts: CounterTrace["impacts"] = [];
    const previousImpact = [-1, -1, -1];
    const snapshot = () =>
      bodies.map(({ body }) => {
        const p = body.translation(),
          q = body.rotation();
        return { position: [p.x, p.y, p.z], quaternion: [q.x, q.y, q.z, q.w] } as CounterPose;
      });
    samples.push(snapshot());
    for (let frame = 1; frame <= Math.round(counterTiming.settle / step); frame++) {
      const time = frame * step;
      bodies.forEach(({ body }, index) => {
        if (!body.isEnabled() && time >= counterRelease[index]) body.setEnabled(true);
      });
      const downward = bodies.map(({ body }) => Math.max(0, -body.linvel().y));
      world.step(events);
      events.drainCollisionEvents((first, second, started) => {
        if (!started || (first !== floor.handle && second !== floor.handle)) return;
        const index = bodies.findIndex(
          ({ collider }) => collider.handle === (first === floor.handle ? second : first),
        );
        if (index < 0 || time - previousImpact[index] < 0.12 || downward[index] < 0.35) return;
        impacts.push({ time, strength: Math.min(1, downward[index] / 5) });
        previousImpact[index] = time;
      });
      samples.push(snapshot());
    }
    return { step, samples, impacts };
  } finally {
    events.free();
    world.free();
  }
}
