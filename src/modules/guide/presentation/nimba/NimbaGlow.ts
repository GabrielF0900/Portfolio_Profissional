import { AdditiveBlending, Color, Mesh, PlaneGeometry, ShaderMaterial, Vector3 } from "three";
import glowFragment from "./shaders/glow.frag.glsl";
import glowVertex from "./shaders/glow.vert.glsl";

/** Núcleo de luz no centro da espiral. */
export class NimbaGlow {
  readonly object: Mesh<PlaneGeometry, ShaderMaterial>;
  readonly uniforms = {
    uColor: { value: new Color("#5b9bff") },
    uOpacity: { value: 0 },
    uCenter: { value: new Vector3(0, 0, -5) },
    uSize: { value: 1 },
  };

  constructor() {
    this.object = new Mesh(
      new PlaneGeometry(1, 1),
      new ShaderMaterial({
        uniforms: this.uniforms,
        transparent: true,
        depthWrite: false,
        depthTest: false,
        blending: AdditiveBlending,
        vertexShader: glowVertex,
        fragmentShader: glowFragment,
      }),
    );
    this.object.frustumCulled = false;
    this.object.renderOrder = 7;
  }
}
