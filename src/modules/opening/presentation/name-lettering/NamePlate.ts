import { CanvasTexture, LinearFilter, Mesh, PlaneGeometry, ShaderMaterial } from "three";
import type { Viewport } from "@/shared/three/frame-context";
import { paintName } from "./paint-name";
import plateFragment from "./shaders/name-plate.frag.glsl";
import plateVertex from "./shaders/name-plate.vert.glsl";

function createNameTexture(viewport: Viewport): CanvasTexture {
  const density = Math.min(2, window.devicePixelRatio || 1);
  const canvas = document.createElement("canvas");
  canvas.width = viewport.width * density;
  canvas.height = viewport.height * density;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("O navegador não abriu o desenho em 2D.");
  context.scale(density, density);
  paintName(context, viewport, { hasAccent: true });

  const texture = new CanvasTexture(canvas);
  texture.generateMipmaps = false;
  texture.minFilter = LinearFilter;
  return texture;
}

/** Nome nítido que aparece por cima das partículas quando elas terminam de se juntar. */
export class NamePlate {
  readonly object: Mesh<PlaneGeometry, ShaderMaterial>;

  constructor(viewport: Viewport) {
    this.object = new Mesh(
      new PlaneGeometry(2, 2),
      new ShaderMaterial({
        uniforms: { uNameMap: { value: createNameTexture(viewport) }, uOpacity: { value: 0 } },
        transparent: true,
        depthTest: false,
        depthWrite: false,
        vertexShader: plateVertex,
        fragmentShader: plateFragment,
      }),
    );
    this.object.frustumCulled = false;
    this.object.renderOrder = 9;
  }

  set opacity(value: number) {
    this.object.visible = value > 0.004;
    this.object.material.uniforms.uOpacity.value = value;
  }

  resize(viewport: Viewport): void {
    const { uNameMap } = this.object.material.uniforms;
    uNameMap.value.dispose();
    uNameMap.value = createNameTexture(viewport);
  }
}
