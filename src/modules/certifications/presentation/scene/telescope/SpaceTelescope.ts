import { DoubleSide, Group, ShaderMaterial, type IUniform } from "three";
import { mergeColoredGeometries } from "@/shared/three/merge-colored-geometries";
import {
  createMetalMaterial,
  createMetalMesh,
  createSolidMesh,
} from "@/shared/three/station/metal";
import type { StationContext } from "@/shared/three/station/station-context";
import { createPrimaryMirrorGeometry } from "./primary-mirror-geometry";
import goldMirror from "./shaders/gold-mirror.chunk.glsl";
import reflectedSky from "./shaders/reflected-sky.chunk.glsl";
import reflectiveFragment from "./shaders/reflective.frag.glsl";
import reflectiveVertex from "./shaders/reflective.vert.glsl";
import sunshield from "./shaders/sunshield.chunk.glsl";
import { createSunshieldParts } from "./sunshield-parts";
import { createMirrorSupportParts, createServiceModuleParts } from "./telescope-parts";

/** Telescópio James Webb: 18 espelhos dourados e o escudo solar de cinco camadas. Olha para +z. */
export class SpaceTelescope {
  readonly object = new Group();

  constructor(
    private readonly context: StationContext,
    private readonly opacity: IUniform<number>,
  ) {
    const metal = createMetalMaterial(context, opacity);
    const shield = new Group();
    shield.position.set(0, -0.315, -0.04);
    shield.add(
      createSolidMesh(
        mergeColoredGeometries(createSunshieldParts()),
        this.createReflectiveMaterial(sunshield),
      ),
      createMetalMesh(createServiceModuleParts(), metal),
    );
    this.object.add(
      createSolidMesh(createPrimaryMirrorGeometry(), this.createReflectiveMaterial(goldMirror)),
      createMetalMesh(createMirrorSupportParts(), metal),
      shield,
    );
  }

  /** `reflection` é um trecho GLSL com a função getReflection. O céu refletido é desenhado no shader. */
  private createReflectiveMaterial(reflection: string): ShaderMaterial {
    return new ShaderMaterial({
      uniforms: { uNoise: this.context.uniforms.uNoise, uOpacity: this.opacity },
      transparent: true,
      side: DoubleSide,
      vertexShader: reflectiveVertex,
      fragmentShader: reflectedSky + reflection + reflectiveFragment,
    });
  }
}
