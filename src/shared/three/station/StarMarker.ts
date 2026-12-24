import { Group, Mesh, PlaneGeometry, ShaderMaterial, type Vector3 } from "three";
import { additiveMaterialOptions } from "../additive-material-options";
import { paintTexture } from "../canvas-texture";
import panelFragment from "./shaders/panel.frag.glsl";
import starFragment from "./shaders/star.frag.glsl";
import starNameVertex from "./shaders/star-name.vert.glsl";
import starVertex from "./shaders/star.vert.glsl";
import type { StationContext } from "./station-context";

const NAME_TEXTURE_SIZE = [700, 110] as const;
const FADE_SPEED = 2.2;

function paintName(name: string, fontFamily: string) {
  const [width, height] = NAME_TEXTURE_SIZE;
  return paintTexture(width, height, (canvas) => {
    canvas.font = `600 58px ${fontFamily}`;
    canvas.fillStyle = "#fff";
    canvas.textAlign = "center";
    canvas.shadowColor = "#000812";
    canvas.shadowBlur = 16;
    /* duas passadas deixam a sombra mais firme */
    canvas.fillText(name, width / 2, 76);
    canvas.fillText(name, width / 2, 76);
  });
}

/** Estrela com o nome de uma parada, para quando ela ainda está longe. */
export class StarMarker {
  readonly object = new Group();
  private readonly opacity = { value: 0 };
  private readonly nameScale = { value: 1 };
  private readonly name: Mesh;

  constructor(context: StationContext, name: string, index: number, position: Vector3) {
    const star = new Mesh(
      new PlaneGeometry(1, 1),
      new ShaderMaterial({
        ...additiveMaterialOptions,
        uniforms: {
          uTime: context.uniforms.uTime,
          uOpacity: this.opacity,
          uIndex: { value: index },
        },
        vertexShader: starVertex,
        fragmentShader: starFragment,
      }),
    );
    star.renderOrder = 5;
    this.name = new Mesh(
      new PlaneGeometry(1, 1),
      new ShaderMaterial({
        uniforms: {
          uMap: { value: paintName(name, context.fontFamily) },
          uOpacity: this.opacity,
          uPresence: { value: 1 },
          uScale: this.nameScale,
        },
        transparent: true,
        depthWrite: false,
        vertexShader: starNameVertex,
        fragmentShader: panelFragment,
      }),
    );
    this.name.renderOrder = 8;
    this.object.add(star, this.name);
    this.object.position.copy(position);
  }

  update(
    deltaSeconds: number,
    view: { brightness: number; showsName: boolean; nameScale: number },
  ): void {
    this.opacity.value +=
      (view.brightness - this.opacity.value) * (1 - Math.exp(-deltaSeconds * FADE_SPEED));
    this.nameScale.value = view.nameScale;
    this.object.visible = this.opacity.value > 0.01;
    this.name.visible = view.showsName;
  }
}
