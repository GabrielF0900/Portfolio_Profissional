import {
  CustomBlending,
  Mesh,
  OneFactor,
  OneMinusSrcAlphaFactor,
  PlaneGeometry,
  ShaderMaterial,
  Vector3,
  type IUniform,
} from "three";
import orbFragment from "./shaders/orb.frag.glsl";
import orbVertex from "./shaders/orb.vert.glsl";

/** Bola de vidro com luz líquida em redemoinho, o corpo da Nimba quando ela acompanha a visita. */
export class NimbaOrb {
  readonly object: Mesh<PlaneGeometry, ShaderMaterial>;
  readonly uniforms;

  constructor(time: IUniform<number>) {
    this.uniforms = {
      uTime: time,
      uVoice: { value: 0 },
      uOpacity: { value: 0 },
      uCenter: { value: new Vector3(0, 0, -5) },
      uSize: { value: 1 },
    };
    this.object = new Mesh(
      new PlaneGeometry(1, 1),
      new ShaderMaterial({
        uniforms: this.uniforms,
        transparent: true,
        depthWrite: false,
        depthTest: false,
        blending: CustomBlending,
        blendSrc: OneFactor,
        blendDst: OneMinusSrcAlphaFactor,
        vertexShader: orbVertex,
        fragmentShader: orbFragment,
      }),
    );
    this.object.frustumCulled = false;
    /* antes da espiral, que passa por cima do vidro */
    this.object.renderOrder = 5.9;
  }
}
