import type { RapierContext } from "@react-three/rapier";

import {
  counterRadius,
  counterRelease,
  counterThickness,
  counterTiming,
  sampleCounterEntry,
  type CounterPose,
  type CounterTrace,
} from "../../../application/counterMotion";

/** Same Rapier gravity/restitution/friction as the Card playground's PhysicsDrop.
 * Bake the coordinated entry and physical settle once so seek, speed and replay share one deterministic clock.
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
      const entry = sampleCounterEntry(index, 0);
      const [x, y, z] = entry.position;
      const [qx, qy, qz, qw] = entry.quaternion;
      const body = world.createRigidBody(
        rapier.RigidBodyDesc.kinematicPositionBased()
          .setTranslation(x, y, z)
          .setRotation({ x: qx, y: qy, z: qz, w: qw })
          .setLinearDamping(0.35)
          .setAngularDamping(0.45),
      );
      const collider = world.createCollider(
        rapier.ColliderDesc.cylinder(counterThickness / 2, counterRadius)
          .setRestitution(0.3)
          .setFriction(0.65)
          .setActiveEvents(rapier.ActiveEvents.CONTACT_FORCE_EVENTS),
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
        if (time < counterTiming.landing) {
          const entry = sampleCounterEntry(index, time);
          const [x, y, z] = entry.position;
          const [qx, qy, qz, qw] = entry.quaternion;
          body.setNextKinematicTranslation({ x, y, z });
          body.setNextKinematicRotation({ x: qx, y: qy, z: qz, w: qw });
        } else if (body.bodyType() !== rapier.RigidBodyType.Dynamic) {
          body.setBodyType(rapier.RigidBodyType.Dynamic, true);
          body.setLinvel({ x: 0, y: -0.2, z: 0 }, true);
          body.setAngvel({ x: 0.3, y: 0, z: index === 0 ? 0.5 : -0.5 }, true);
        }
      });
      world.step(events);
      // Entry paths are coordinated; physical contact peaks own the landing clacks.
      events.drainContactForceEvents((contact) => {
        const first = contact.collider1(),
          second = contact.collider2();
        if (first !== floor.handle && second !== floor.handle) return;
        const index = bodies.findIndex(
          ({ collider }) => collider.handle === (first === floor.handle ? second : first),
        );
        const force = contact.totalForceMagnitude();
        if (index < 0 || time - previousImpact[index] < 0.2 || force < 3) return;
        impacts.push({ time, strength: Math.min(1, force / 20) });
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
