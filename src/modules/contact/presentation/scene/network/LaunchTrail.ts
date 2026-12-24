import { CylinderGeometry, Mesh, ShaderMaterial, Vector3 } from "three";
import { smoothStep } from "@/shared/math/interpolation";
import { additiveMaterialOptions } from "@/shared/three/additive-material-options";
import { toGlobePosition } from "@/shared/three/geographic-coordinates";
import lightTubeVertex from "@/shared/three/station/shaders/light-tube.vert.glsl";
import type { StationContext } from "@/shared/three/station/station-context";
import { connectedCitiesData } from "../../../infrastructure/connected-cities-data";
import launchTrailFragment from "./shaders/launch-trail.frag.glsl";

const HEIGHT = 0.62;
const FADE_SPEED = 0.28;

/** O facho que saiu do datacenter, visto do espaço: sobe de São Paulo e se desfaz na rede. */
export class LaunchTrail {
  readonly object: Mesh<CylinderGeometry, ShaderMaterial>;
  private strength = 0;

  constructor({ uniforms }: StationContext) {
    this.object = new Mesh(
      new CylinderGeometry(0.003, 0.00042, HEIGHT, 14, 20, true).translate(0, HEIGHT / 2, 0),
      new ShaderMaterial({
        ...additiveMaterialOptions,
        uniforms: { uTime: uniforms.uTime, uOpacity: { value: 0 } },
        vertexShader: lightTubeVertex,
        fragmentShader: launchTrailFragment,
      }),
    );
    const ground = toGlobePosition(connectedCitiesData.saoPaulo);
    this.object.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), ground);
    this.object.position.copy(ground).multiplyScalar(0.999);
    this.object.renderOrder = 4.5;
    this.object.visible = false;
  }

  light(): void {
    this.strength = 1;
  }

  /** Só começa a se apagar quando a câmera já está subindo para a seção. */
  update(deltaSeconds: number, isFading: boolean): void {
    if (isFading) this.strength = Math.max(0, this.strength - deltaSeconds * FADE_SPEED);
    this.object.material.uniforms.uOpacity.value = smoothStep(this.strength);
    this.object.visible = this.strength > 0.01;
  }
}
