import type { IUniform, ShaderMaterial } from "three";
import { createMetalMaterial } from "@/shared/three/station/metal";
import type { StationContext } from "@/shared/three/station/station-context";
import foilBump from "./shaders/foil-bump.chunk.glsl";

export interface SatelliteMaterials {
  metal: ShaderMaterial;
  /** Manta dourada amassada, como a que protege os satélites reais do calor. */
  goldFoil: ShaderMaterial;
}

export function createSatelliteMaterials(
  context: StationContext,
  opacity: IUniform<number>,
): SatelliteMaterials {
  return {
    metal: createMetalMaterial(context, opacity),
    goldFoil: createMetalMaterial(context, opacity, { bump: foilBump }),
  };
}
