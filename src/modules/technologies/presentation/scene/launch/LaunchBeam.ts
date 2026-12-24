import {
  Color,
  CylinderGeometry,
  Group,
  Mesh,
  PlaneGeometry,
  ShaderMaterial,
  TorusGeometry,
  type BufferGeometry,
  type IUniform,
} from "three";
import { smootherStep } from "@/shared/math/interpolation";
import { additiveMaterialOptions } from "@/shared/three/additive-material-options";
import lightTubeVertex from "@/shared/three/station/shaders/light-tube.vert.glsl";
import type { StationContext } from "@/shared/three/station/station-context";
import { BUILDING } from "../arrival/site/building-parts";
import beamAirFragment from "./shaders/beam-air.frag.glsl";
import beamCoreFragment from "./shaders/beam-core.frag.glsl";
import beamRingFragment from "./shaders/beam-ring.frag.glsl";
import roofLightFragment from "./shaders/roof-light.frag.glsl";

const BEAM_HEIGHT = 1100;
const BEAM_Z = -16;
const RISING_SECONDS = 3.4;
const RING_COUNT = 4;
const RING_HEIGHT = 330;
const ringColors = [new Color(0.35, 0.78, 1), new Color(1, 0.62, 0.28)];

interface BeamRing {
  mesh: Mesh<BufferGeometry, ShaderMaterial>;
  offset: number;
}

/** Facho de luz que sai do telhado do datacenter, com os dados subindo para o espaço. */
export class LaunchBeam {
  readonly object = new Group();
  private readonly strength = { value: 0 };
  private readonly rings: readonly BeamRing[];

  constructor({ uniforms }: StationContext) {
    const sharedUniforms = { uTime: uniforms.uTime, uStrength: this.strength };
    const addLight = (
      geometry: BufferGeometry,
      fragmentShader: string,
      renderOrder: number,
      extraUniforms: Record<string, IUniform> = {},
    ) => {
      const mesh = new Mesh(
        geometry,
        new ShaderMaterial({
          ...additiveMaterialOptions,
          uniforms: { ...sharedUniforms, ...extraUniforms },
          vertexShader: lightTubeVertex,
          fragmentShader,
        }),
      );
      mesh.renderOrder = renderOrder;
      this.object.add(mesh);
      return mesh;
    };
    const createColumn = (radius: number) =>
      new CylinderGeometry(radius * 1.5, radius, BEAM_HEIGHT, 32, 1, true).translate(
        0,
        BEAM_HEIGHT / 2,
        0,
      );

    addLight(createColumn(1.1), beamCoreFragment, 4.4);
    addLight(createColumn(6.5), beamAirFragment, 4.3);
    const roofLight = addLight(
      new PlaneGeometry(64, 64).rotateX(-Math.PI / 2).translate(0, 0.5, 0),
      roofLightFragment,
      4.2,
    );
    roofLight.material.depthTest = false;
    this.rings = Array.from({ length: RING_COUNT }, (_, index) => ({
      mesh: addLight(
        new TorusGeometry(4.2, 0.3, 10, 72).rotateX(Math.PI / 2),
        beamRingFragment,
        4.5,
        { uColor: { value: ringColors[index % 2] }, uOpacity: { value: 0 } },
      ),
      offset: index / RING_COUNT,
    }));
    this.object.position.set(0, BUILDING.height + 0.4, BEAM_Z);
    this.object.visible = false;
  }

  /** `seconds` é o tempo desde que a cidade apareceu, ou null fora da saída. */
  update(seconds: number | null): void {
    this.object.visible = seconds !== null;
    if (seconds === null) return;
    this.strength.value = smootherStep(seconds / RISING_SECONDS);
    this.rings.forEach(({ mesh, offset }) => {
      const progress = (seconds * 0.24 + offset) % 1;
      mesh.position.y = progress * progress * RING_HEIGHT;
      mesh.scale.setScalar(1 + progress * 1.6);
      mesh.material.uniforms.uOpacity.value =
        Math.sin(progress * Math.PI) * 0.8 * this.strength.value;
    });
  }
}
