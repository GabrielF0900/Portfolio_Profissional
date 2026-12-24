import { Mesh, PlaneGeometry, ShaderMaterial, type IUniform } from "three";
import { lerp } from "@/shared/math/interpolation";
import type { DetailTarget, StationFrame } from "@/shared/three/station/OrbitalStation";
import planeVertex from "@/shared/three/station/shaders/plane.vert.glsl";
import type { StationContext } from "@/shared/three/station/station-context";
import { placeOnCollectionOrbit } from "./collection-orbit";
import { paintCertificateCard, type CertificateCardText } from "./paint-certificate-card";
import certificateCardFragment from "./shaders/certificate-card.frag.glsl";

export interface CertificateCardData extends CertificateCardText {
  slug: string;
}

const WIDTH = 0.392;
const HEIGHT = 0.196;
const FOCUS_SPEED = 9;

/** Cartão de um certificado na órbita do telescópio. Destacado, vem para a frente. */
export class CertificateCard {
  readonly object: Mesh<PlaneGeometry, ShaderMaterial>;
  private focus = 0;

  constructor(
    { uniforms, fontFamily }: StationContext,
    opacity: IUniform<number>,
    private readonly data: CertificateCardData,
    index: number,
  ) {
    this.object = new Mesh(
      new PlaneGeometry(WIDTH, HEIGHT),
      new ShaderMaterial({
        uniforms: {
          uTime: uniforms.uTime,
          uCardMap: { value: paintCertificateCard(data, fontFamily) },
          uOpacity: opacity,
          uHighlight: { value: 0 },
          uCloseness: { value: 1 },
          uIndex: { value: index },
        },
        transparent: true,
        depthWrite: false,
        vertexShader: planeVertex,
        fragmentShader: certificateCardFragment,
      }),
    );
  }

  get target(): DetailTarget {
    return {
      id: this.data.slug,
      object: this.object,
      halfWidth: WIDTH / 2,
      halfHeight: HEIGHT / 2,
    };
  }

  update({ deltaSeconds, focusedDetail, viewport }: StationFrame, orbitAngle: number): void {
    const { object } = this;
    const isFocused = focusedDetail === this.data.slug;
    this.focus += (Number(isFocused) - this.focus) * (1 - Math.exp(-deltaSeconds * FOCUS_SPEED));

    /* 1 na parte da órbita mais perto da câmera e 0 atrás do telescópio */
    const closeness = 0.5 - Math.sin(orbitAngle) * 0.5;
    placeOnCollectionOrbit(object.position, orbitAngle);
    object.position.z += this.focus * 0.25;
    const layoutScale = viewport.isNarrow ? 1.1 : 1;
    object.scale.setScalar(lerp(0.92, 0.98, closeness) * layoutScale * (1 + this.focus * 0.18));
    object.renderOrder = 6 + closeness * 0.8 + this.focus;
    object.material.uniforms.uHighlight.value = this.focus;
    object.material.uniforms.uCloseness.value = Math.max(this.focus, closeness);
  }
}
