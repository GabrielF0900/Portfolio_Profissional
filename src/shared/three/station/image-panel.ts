import { DoubleSide, Mesh, PlaneGeometry, ShaderMaterial, type IUniform, type Texture } from "three";
import panelFragment from "./shaders/panel.frag.glsl";
import planeVertex from "./shaders/plane.vert.glsl";

export type ImagePanel = Mesh<PlaneGeometry, ShaderMaterial>;

/** Plano com uma imagem. `uPresence` esconde só ele, sem mexer no resto da estação. */
export function createImagePanel(
  texture: Texture | null,
  size: readonly [width: number, height: number],
  opacity: IUniform<number>,
  renderOrder: number,
): ImagePanel {
  const panel = new Mesh(
    new PlaneGeometry(...size),
    new ShaderMaterial({
      uniforms: { uMap: { value: texture }, uOpacity: opacity, uPresence: { value: 1 } },
      transparent: true,
      depthWrite: false,
      side: DoubleSide,
      vertexShader: planeVertex,
      fragmentShader: panelFragment,
    }),
  );
  panel.renderOrder = renderOrder;
  return panel;
}
