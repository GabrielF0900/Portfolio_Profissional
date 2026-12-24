import { CylinderGeometry, Group, Mesh, ShaderMaterial } from "three";
import { clamp } from "@/shared/math/interpolation";
import { additiveMaterialOptions } from "@/shared/three/additive-material-options";
import type { StationContext } from "@/shared/three/station/station-context";
import { groundPlacements } from "../projects-layout";
import lightTubeVertex from "@/shared/three/station/shaders/light-tube.vert.glsl";
import projectBeamFragment from "./shaders/project-beam.frag.glsl";

const HEIGHT = 0.075;
const GROWTH_SPEED = 0.55;
const FADE_SPEED = 1.4;

/** Na visão geral, uma coluna de luz sobe do planeta no lugar de cada projeto. */
export class ProjectBeams {
  readonly object = new Group();
  private readonly progress = { value: 0 };

  constructor({ uniforms }: StationContext) {
    const geometry = new CylinderGeometry(0.0065, 0.0025, HEIGHT, 12, 1, true);
    geometry.translate(0, HEIGHT / 2, 0);
    groundPlacements.forEach((placement, index) => {
      const beam = new Mesh(
        geometry,
        new ShaderMaterial({
          ...additiveMaterialOptions,
          uniforms: {
            uTime: uniforms.uTime,
            uProgress: this.progress,
            uIndex: { value: index },
          },
          vertexShader: lightTubeVertex,
          fragmentShader: projectBeamFragment,
        }),
      );
      beam.matrixAutoUpdate = false;
      beam.matrix.copy(placement);
      beam.renderOrder = 4;
      this.object.add(beam);
    });
  }

  reset(): void {
    this.progress.value = 0;
  }

  update(deltaSeconds: number, areLit: boolean): void {
    const speed = areLit ? GROWTH_SPEED : -FADE_SPEED;
    this.progress.value = clamp(this.progress.value + deltaSeconds * speed);
    this.object.visible = this.progress.value > 0.01;
  }
}
