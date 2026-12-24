import { Group, Mesh, PlaneGeometry, ShaderMaterial, type Vector3 } from "three";
import { additiveMaterialOptions } from "../additive-material-options";
import { paintTexture, traceRoundedRectangle } from "../canvas-texture";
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
    canvas.font = `700 56px ${fontFamily}`;
    canvas.textAlign = "center";
    /* a placa mantém o nome legível na frente de nuvens e desertos */
    const plateWidth = canvas.measureText(name).width + 64;
    traceRoundedRectangle(canvas, [(width - plateWidth) / 2, 8, plateWidth, 94], 47);
    canvas.fillStyle = "rgba(6,16,54,.82)";
    canvas.fill();
    canvas.lineWidth = 4;
    canvas.strokeStyle = "rgba(140,210,255,.75)";
    canvas.stroke();
    canvas.fillStyle = "#fff";
    canvas.fillText(name, width / 2, 75);
  });
}

export interface StarMarkerOptions {
  name: string;
  /** Ordem da parada, que defasa o pulso de cada estrela. */
  index: number;
  position: Vector3;
  /** Tamanho em relação à estrela comum. */
  size?: number;
  /** O nome fica embaixo da estrela, na frente do planeta. */
  hasNameOverPlanet?: boolean;
}

export interface StarMarkerView {
  brightness: number;
  showsName: boolean;
  nameScale: number;
  /** Altura do nome acima da estrela, antes da escala. */
  nameOffset?: number;
}

const DEFAULT_NAME_OFFSET = 0.027;

/** Estrela com o nome de uma parada, para quando ela ainda está longe. */
export class StarMarker {
  readonly object = new Group();
  private readonly opacity = { value: 0 };
  private readonly nameScale = { value: 1 };
  private readonly nameOffset = { value: DEFAULT_NAME_OFFSET };
  private readonly name: Mesh;

  constructor(
    context: StationContext,
    { name, index, position, size = 1, hasNameOverPlanet = false }: StarMarkerOptions,
  ) {
    const star = new Mesh(
      new PlaneGeometry(1, 1),
      new ShaderMaterial({
        ...additiveMaterialOptions,
        uniforms: {
          uTime: context.uniforms.uTime,
          uOpacity: this.opacity,
          uIndex: { value: index },
          uSize: { value: size },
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
          uNameOffset: this.nameOffset,
        },
        transparent: true,
        depthWrite: false,
        depthTest: !hasNameOverPlanet,
        vertexShader: starNameVertex,
        fragmentShader: panelFragment,
      }),
    );
    this.name.renderOrder = 8;
    this.object.add(star, this.name);
    this.object.position.copy(position);
  }

  update(deltaSeconds: number, view: StarMarkerView): void {
    this.opacity.value +=
      (view.brightness - this.opacity.value) * (1 - Math.exp(-deltaSeconds * FADE_SPEED));
    this.nameScale.value = view.nameScale;
    this.nameOffset.value = view.nameOffset ?? DEFAULT_NAME_OFFSET;
    this.object.visible = this.opacity.value > 0.01;
    this.name.visible = view.showsName;
  }
}
