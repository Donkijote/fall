import { Suspense, useLayoutEffect, useMemo, useRef } from "react";
import { Color, OrthographicCamera, SRGBColorSpace, type Group } from "three";

import face from "@/assets/sings-celebration/three-of-a-kind/counter-top.webp";

import { useTexture } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Physics, useRapier } from "@react-three/rapier";

import {
  counterRelease,
  counterRadius,
  counterThickness,
  sampleCounterMotion,
  type CounterClock,
  type CounterTrace,
} from "../../../application/counterMotion";
import { createCounterTrace } from "./counterPhysics";

const woodTone = new Color("saddlebrown").multiplyScalar(0.28);
const brassTone = new Color("darkgoldenrod").multiplyScalar(0.65);

function CounterScene({
  clock,
  ready,
}: {
  clock: CounterClock;
  ready: (trace: CounterTrace) => void;
}) {
  const { rapier } = useRapier();
  const trace = useMemo(() => createCounterTrace(rapier), [rapier]);
  const texture = useTexture(face);
  const meshes = useRef<(Group | null)[]>([]);
  const { camera, size } = useThree();
  useLayoutEffect(() => {
    texture.colorSpace = SRGBColorSpace;
    texture.needsUpdate = true;
    if (camera instanceof OrthographicCamera) {
      camera.zoom = size.width / 4.6;
      camera.position.set(0, 5, 7);
      camera.lookAt(0, 0.45, 0);
      camera.updateProjectionMatrix();
    }
  }, [camera, size.width, texture]);
  useLayoutEffect(() => {
    ready(trace);
  }, [ready, trace]);
  useFrame(() => {
    meshes.current.forEach((mesh, index) => {
      if (!mesh) return;
      const pose = sampleCounterMotion(trace, index, clock.time);
      mesh.position.fromArray(pose.position);
      mesh.quaternion.fromArray(pose.quaternion);
      mesh.visible = clock.time >= counterRelease[index];
    });
  });
  return (
    <>
      <ambientLight intensity={1.6} />
      <directionalLight
        castShadow
        position={[-3, 6, 5]}
        intensity={2.2}
        color="ivory"
        shadow-mapSize={[512, 512]}
        shadow-bias={-0.001}
      />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.003, 0]} receiveShadow>
        <planeGeometry args={[15, 15]} />
        <shadowMaterial transparent opacity={0.28} />
      </mesh>
      {[0, 1, 2].map((index) => (
        <group
          key={index}
          ref={(element) => {
            meshes.current[index] = element;
          }}
        >
          <mesh castShadow receiveShadow>
            <cylinderGeometry args={[counterRadius, counterRadius, counterThickness, 64]} />
            <meshStandardMaterial
              color={woodTone}
              roughness={0.88}
              metalness={0.02}
              onBeforeCompile={(shader) => {
                shader.vertexShader =
                  "varying vec3 vCounterWood;\n" +
                  shader.vertexShader.replace(
                    "#include <begin_vertex>",
                    "#include <begin_vertex>\nvCounterWood = position;",
                  );
                shader.fragmentShader =
                  "varying vec3 vCounterWood;\n" +
                  shader.fragmentShader.replace(
                    "#include <color_fragment>",
                    "#include <color_fragment>\nfloat grain = 0.82 + 0.12 * sin(vCounterWood.y * 310.0 + sin(atan(vCounterWood.z, vCounterWood.x) * 29.0) * 3.0);\ndiffuseColor.rgb *= grain;",
                  );
              }}
            />
          </mesh>
          {[-1, 1].map((side) => (
            <group
              key={side}
              position={[0, side * (counterThickness / 2 + 0.001), 0]}
              rotation={[(side * -Math.PI) / 2, 0, 0]}
            >
              <mesh>
                <circleGeometry args={[counterRadius, 64]} />
                <meshStandardMaterial map={texture} transparent alphaTest={0.02} roughness={0.72} />
              </mesh>
              <mesh>
                <torusGeometry args={[counterRadius * 0.92, 0.012, 8, 64]} />
                <meshStandardMaterial color={brassTone} metalness={0.65} roughness={0.4} />
              </mesh>
            </group>
          ))}
          {[-1, 1].map((side) => (
            <mesh
              key={`edge-${side}`}
              position={[0, side * 0.061, 0]}
              rotation={[-Math.PI / 2, 0, 0]}
            >
              <torusGeometry args={[counterRadius * 0.992, 0.006, 6, 64]} />
              <meshStandardMaterial color={brassTone} metalness={0.65} roughness={0.4} />
            </mesh>
          ))}
        </group>
      ))}
    </>
  );
}

export default function CounterPhysicsCanvas({
  clock,
  ready,
}: {
  clock: CounterClock;
  ready: (trace: CounterTrace) => void;
}) {
  return (
    <Canvas
      orthographic
      shadows="percentage"
      dpr={[1, 2]}
      camera={{ position: [0, 5, 7], zoom: 70, near: 0.1, far: 40 }}
      gl={{ alpha: true, antialias: true }}
    >
      <Suspense fallback={null}>
        <Physics paused>
          <CounterScene clock={clock} ready={ready} />
        </Physics>
      </Suspense>
    </Canvas>
  );
}
