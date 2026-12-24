import { Mesh, PlaneGeometry, ShaderMaterial, type IUniform, type Texture } from "three";
import type { DetailTarget, StationFrame } from "@/shared/three/station/OrbitalStation";
import type { StationContext } from "@/shared/three/station/station-context";
import badgeFragment from "./shaders/badge.frag.glsl";
import badgeVertex from "./shaders/badge.vert.glsl";
import cutoutShape from "./shaders/cutout-shape.chunk.glsl";
import finishedBadge from "./shaders/finished-badge.chunk.glsl";
import hexagonShape from "./shaders/hexagon-shape.chunk.glsl";
import printedBadge from "./shaders/printed-badge.chunk.glsl";
import sheetShape from "./shaders/sheet-shape.chunk.glsl";

/** Selo de seis lados, imagem recortada pelo próprio fundo ou folha inteira. */
type BadgeShape = "hexagon" | "cutout" | "sheet";

export interface CredentialBadgeOptions {
  /** Identificador do certificado que o clique abre. */
  slug: string;
  image: Texture;
  position: readonly [x: number, y: number, z: number];
  size: readonly [width: number, height: number];
  shape: BadgeShape;
  /** Mostra o selo sendo impresso de baixo para cima, com o resto em holograma. */
  isUnderConstruction?: boolean;
}

const FOCUS_SPEED = 9;
const FOCUS_GROWTH = 0.05;

const shapeShaders: Readonly<Record<BadgeShape, string>> = {
  hexagon: hexagonShape,
  cutout: cutoutShape,
  sheet: sheetShape,
};

/** Imagem de uma credencial, com um brilho que passa e resposta ao ponteiro. */
export class CredentialBadge {
  readonly object: Mesh<PlaneGeometry, ShaderMaterial>;
  private focus = 0;

  constructor(
    { uniforms }: StationContext,
    opacity: IUniform<number>,
    private readonly options: CredentialBadgeOptions,
  ) {
    const { image, position, size, shape, isUnderConstruction = false } = options;
    const finish = isUnderConstruction ? printedBadge : finishedBadge;
    this.object = new Mesh(
      new PlaneGeometry(...size),
      new ShaderMaterial({
        uniforms: {
          uTime: uniforms.uTime,
          uNoise: uniforms.uNoise,
          uBadgeMap: { value: image },
          uOpacity: opacity,
          uHighlight: { value: 0 },
          uProgress: { value: 1 },
        },
        transparent: true,
        depthWrite: false,
        vertexShader: badgeVertex,
        fragmentShader: `uniform float uTime;\n${shapeShaders[shape]}${finish}${badgeFragment}`,
      }),
    );
    this.object.renderOrder = 6;
    this.object.position.set(...position);
  }

  get target(): DetailTarget {
    const { slug, size, shape } = this.options;
    const [width, height] = size;
    /* o hexágono e o escudo são mais estreitos que a imagem */
    const halfWidth = shape === "sheet" ? width * 0.5 : width * 0.44;
    return { id: slug, object: this.object, halfWidth, halfHeight: height * 0.5 };
  }

  /** De 0 a 1, quanto do selo já foi impresso. */
  set printProgress(progress: number) {
    this.object.material.uniforms.uProgress.value = progress;
  }

  update({ deltaSeconds, focusedDetail }: StationFrame): void {
    const isFocused = focusedDetail === this.options.slug;
    this.focus += (Number(isFocused) - this.focus) * (1 - Math.exp(-deltaSeconds * FOCUS_SPEED));
    this.object.material.uniforms.uHighlight.value = this.focus;
    this.object.scale.setScalar(1 + this.focus * FOCUS_GROWTH);
  }
}
