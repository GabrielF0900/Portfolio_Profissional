import { Mesh, PlaneGeometry, ShaderMaterial } from "three";
import { smoothStep } from "@/shared/math/interpolation";
import { additiveMaterialOptions } from "@/shared/three/additive-material-options";
import { toGlobePosition } from "@/shared/three/geographic-coordinates";
import sunriseGlowFragment from "./shaders/sunrise-glow.frag.glsl";
import sunriseGlowVertex from "./shaders/sunrise-glow.vert.glsl";

/** Ponto do horizonte por onde o Sol aparece, visto da câmera da despedida. */
const SUNRISE_POINT = { latitude: 60.5, longitude: -38 };

/** Claridade do amanhecer, atrás da borda do planeta. */
export class SunriseGlow {
  readonly object: Mesh<PlaneGeometry, ShaderMaterial>;

  constructor() {
    this.object = new Mesh(
      new PlaneGeometry(2.6, 1.5),
      new ShaderMaterial({
        ...additiveMaterialOptions,
        uniforms: { uOpacity: { value: 0 } },
        vertexShader: sunriseGlowVertex,
        fragmentShader: sunriseGlowFragment,
      }),
    );
    this.object.position.copy(toGlobePosition(SUNRISE_POINT, 0.985));
    this.object.renderOrder = 0.5;
  }

  set opacity(value: number) {
    this.object.visible = value > 0.004;
    this.object.material.uniforms.uOpacity.value = smoothStep(value * 1.4);
  }
}
