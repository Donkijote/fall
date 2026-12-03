import type { OrthographicCamera } from "three";

/** Full 4:3 stage, including clearance above the rolling rims and below the stack. */
export function frameCounterCamera(camera: OrthographicCamera, width: number) {
  camera.zoom = width / 5.6;
  camera.position.set(0, 5, 7);
  camera.lookAt(0, 0.15, -0.15);
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
}
