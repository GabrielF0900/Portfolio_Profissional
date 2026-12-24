import {
  LinearFilter,
  LinearMipmapLinearFilter,
  Matrix4,
  Mesh,
  PerspectiveCamera,
  PlaneGeometry,
  ShaderMaterial,
  Vector2,
  WebGLRenderTarget,
  type Scene,
  type WebGLRenderer,
} from "three";
import type { StationContext } from "@/shared/three/station/station-context";
import { layoutDefines } from "../datacenter-layout";
import { sharedUniforms } from "../shaders/corridor-chunks";
import surfaceVertex from "../shaders/surface.vert.glsl";
import polishedFloorFragment from "./shaders/polished-floor.frag.glsl";

const SMALLEST_REFLECTION = 64;

/**
 * Piso encerado. A cena é desenhada antes de cabeça para baixo, menor que a tela, e o
 * piso mostra essa imagem com um leve borrão.
 */
export class PolishedFloor {
  readonly object: Mesh<PlaneGeometry, ShaderMaterial>;
  private readonly reflection = new WebGLRenderTarget(16, 16, {
    generateMipmaps: true,
    minFilter: LinearMipmapLinearFilter,
    magFilter: LinearFilter,
  });
  private readonly mirroredCamera = new PerspectiveCamera();
  private readonly mirror = new Matrix4().makeScale(1, -1, 1);
  private readonly screenSize = { value: new Vector2(1, 1) };
  private readonly resolution: number;

  constructor({ uniforms, isCompact }: StationContext) {
    this.resolution = isCompact ? 0.38 : 0.5;
    this.mirroredCamera.matrixWorldAutoUpdate = false;
    this.object = new Mesh(
      new PlaneGeometry(16, 60).rotateX(-Math.PI / 2).translate(0, 0, -16),
      new ShaderMaterial({
        uniforms: {
          uTime: uniforms.uTime,
          uCameraPosition: uniforms.uCameraPosition,
          uReflection: { value: this.reflection.texture },
          uScreenSize: this.screenSize,
        },
        defines: layoutDefines,
        vertexShader: surfaceVertex,
        fragmentShader: sharedUniforms + polishedFloorFragment,
      }),
    );
  }

  /** Quem chama esconde antes o que não aparece no piso. */
  renderReflection(renderer: WebGLRenderer, scene: Scene, camera: PerspectiveCamera): void {
    const { reflection, mirroredCamera, mirror, resolution } = this;
    const screen = renderer.getDrawingBufferSize(this.screenSize.value);
    const width = Math.max(SMALLEST_REFLECTION, Math.round(screen.x * resolution));
    const height = Math.max(SMALLEST_REFLECTION, Math.round(screen.y * resolution));
    if (reflection.width !== width || reflection.height !== height) {
      reflection.setSize(width, height);
    }
    mirroredCamera.projectionMatrix.copy(camera.projectionMatrix);
    mirroredCamera.projectionMatrixInverse.copy(camera.projectionMatrixInverse);
    mirroredCamera.matrixWorld.multiplyMatrices(mirror, camera.matrixWorld);
    mirroredCamera.matrixWorldInverse.copy(camera.matrixWorldInverse).multiply(mirror);

    this.object.visible = false;
    renderer.setRenderTarget(reflection);
    renderer.clear();
    renderer.render(scene, mirroredCamera);
    renderer.setRenderTarget(null);
    this.object.visible = true;
  }

  dispose(): void {
    this.reflection.dispose();
  }
}
