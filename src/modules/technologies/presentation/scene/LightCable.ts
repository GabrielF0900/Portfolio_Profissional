import { Color, CylinderGeometry, Mesh, ShaderMaterial, Vector3, type IUniform, type MaterialParameters } from "three";
import type { Rgb } from "@/shared/three/merge-colored-geometries";
import lightCableVertex from "./shaders/light-cable.vert.glsl";

const SIDES = 8;

export interface LightCableOptions {
  time: IUniform<number>;
  color: Rgb;
  /** Defasagem dos dados em relação aos outros cabos. */
  phase: number;
  radius: number;
  segments: number;
  fragmentShader: string;
  uniforms?: Record<string, IUniform>;
  material?: MaterialParameters;
}

/** Cabo em curva cujas pontas podem se mover: a placa de vídeo dobra o tubo a cada quadro. */
export class LightCable {
  readonly object: Mesh<CylinderGeometry, ShaderMaterial>;
  readonly start = new Vector3();
  readonly startHandle = new Vector3();
  readonly endHandle = new Vector3();
  readonly end = new Vector3();

  constructor(options: LightCableOptions) {
    const { time, color, phase, radius, segments, fragmentShader, uniforms, material } = options;
    this.object = new Mesh(
      new CylinderGeometry(1, 1, 1, SIDES, segments, true),
      new ShaderMaterial({
        ...material,
        uniforms: {
          uTime: time,
          uStart: { value: this.start },
          uStartHandle: { value: this.startHandle },
          uEndHandle: { value: this.endHandle },
          uEnd: { value: this.end },
          uRadius: { value: radius },
          uPhase: { value: phase },
          uColor: { value: new Color(...color) },
          ...uniforms,
        },
        vertexShader: lightCableVertex,
        fragmentShader,
      }),
    );
  }
}
