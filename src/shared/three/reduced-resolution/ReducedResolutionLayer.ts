import {
  CustomBlending,
  LinearFilter,
  Mesh,
  OneFactor,
  OneMinusSrcAlphaFactor,
  Scene,
  ShaderMaterial,
  Vector2,
  WebGLRenderTarget,
  type BufferGeometry,
  type Camera,
  type Object3D,
  type WebGLRenderer,
} from "three";
import sharpenedLayerFragment from "./shaders/sharpened-layer.frag.glsl";
import sharpenedLayerVertex from "./shaders/sharpened-layer.vert.glsl";

/** Quanto menos pontos calculados, mais a ampliação reforça as bordas. */
const SHARPNESS_AT_FULL_SIZE = 0.05;
const SHARPNESS_AT_HALF_SIZE = 0.17;

export interface ReducedResolutionOptions {
  /** Objeto com o shader pesado, desenhado fora da tela. */
  content: Object3D;
  /** Silhueta por onde a imagem pronta aparece na cena, em resolução cheia. */
  silhouette: BufferGeometry;
  isOpaque: boolean;
  renderOrder: number;
}

/**
 * Calcula um objeto pesado em uma imagem menor que a tela e a mostra ampliada, com as bordas
 * nítidas. Assim uma placa de vídeo simples desenha todo o resto na resolução da tela.
 */
export class ReducedResolutionLayer {
  /** O que entra na cena no lugar do conteúdo original. */
  readonly object: Mesh<BufferGeometry, ShaderMaterial>;
  readonly scene = new Scene();
  private readonly target = new WebGLRenderTarget(1, 1, {
    depthBuffer: false,
    minFilter: LinearFilter,
    magFilter: LinearFilter,
  });

  constructor({ content, silhouette, isOpaque, renderOrder }: ReducedResolutionOptions) {
    this.scene.add(content);
    this.object = new Mesh(
      silhouette,
      new ShaderMaterial({
        defines: isOpaque ? { IS_OPAQUE: "" } : {},
        uniforms: {
          uLayerMap: { value: this.target.texture },
          uScreenSize: { value: new Vector2(1, 1) },
          uLayerTexel: { value: new Vector2(1, 1) },
          uSharpness: { value: SHARPNESS_AT_FULL_SIZE },
        },
        transparent: !isOpaque,
        depthWrite: isOpaque,
        blending: CustomBlending,
        blendSrc: OneFactor,
        blendDst: OneMinusSrcAlphaFactor,
        vertexShader: sharpenedLayerVertex,
        fragmentShader: sharpenedLayerFragment,
      }),
    );
    this.object.renderOrder = renderOrder;
    this.object.frustumCulled = false;
  }

  /** `share` é o lado da imagem menor em relação ao lado da tela, até 1. */
  setSize(screenWidth: number, screenHeight: number, share: number): void {
    const width = Math.max(1, Math.round(screenWidth * share));
    const height = Math.max(1, Math.round(screenHeight * share));
    this.target.setSize(width, height);
    const { uScreenSize, uLayerTexel, uSharpness } = this.object.material.uniforms;
    uScreenSize.value.set(screenWidth, screenHeight);
    uLayerTexel.value.set(1 / width, 1 / height);
    uSharpness.value =
      SHARPNESS_AT_FULL_SIZE +
      (SHARPNESS_AT_HALF_SIZE - SHARPNESS_AT_FULL_SIZE) * Math.min(1, (1 - share) * 2);
  }

  /** Prepara a imagem do quadro. Vem antes de a cena ser desenhada na tela. */
  render(renderer: WebGLRenderer, camera: Camera): void {
    if (!this.object.visible) return;
    const clearAlpha = renderer.getClearAlpha();
    renderer.setRenderTarget(this.target);
    renderer.setClearAlpha(0);
    renderer.clear();
    renderer.render(this.scene, camera);
    renderer.setClearAlpha(clearAlpha);
    renderer.setRenderTarget(null);
  }

  dispose(): void {
    this.target.dispose();
  }
}
