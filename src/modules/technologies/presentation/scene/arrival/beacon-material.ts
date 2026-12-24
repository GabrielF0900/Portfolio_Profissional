import { ShaderMaterial } from "three";
import { additiveMaterialOptions } from "@/shared/three/additive-material-options";
import type { StationContext } from "@/shared/three/station/station-context";
import beaconFragment from "./shaders/beacon.frag.glsl";
import beaconVertex from "./shaders/beacon.vert.glsl";

/** Luz vermelha que pisca no alto de prédios e antenas. */
export function createBeaconMaterial({ uniforms }: StationContext): ShaderMaterial {
  return new ShaderMaterial({
    ...additiveMaterialOptions,
    uniforms: { uTime: uniforms.uTime },
    vertexShader: beaconVertex,
    fragmentShader: beaconFragment,
  });
}
