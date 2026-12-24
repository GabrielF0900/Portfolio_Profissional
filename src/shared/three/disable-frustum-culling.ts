import type { Object3D } from "three";

/** Os shaders movem os vértices, então a caixa calculada pelo Three.js não vale. */
export function disableFrustumCulling(root: Object3D): void {
  root.traverse((object) => {
    object.frustumCulled = false;
  });
}
