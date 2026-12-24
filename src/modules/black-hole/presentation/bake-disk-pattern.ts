import {
  Camera,
  ClampToEdgeWrapping,
  LinearMipmapLinearFilter,
  Mesh,
  PlaneGeometry,
  RepeatWrapping,
  Scene,
  ShaderMaterial,
  WebGLRenderTarget,
  type WebGLRenderer,
} from "three";
import patternFragment from "./shaders/disk-pattern.frag.glsl";
import patternVertex from "./shaders/disk-pattern.vert.glsl";

/** Desenha os fios de gás do disco uma única vez, na placa de vídeo. */
export function bakeDiskPattern(renderer: WebGLRenderer, isCompact: boolean): WebGLRenderTarget {
  const target = new WebGLRenderTarget(isCompact ? 1024 : 2048, isCompact ? 256 : 512, {
    generateMipmaps: true,
    minFilter: LinearMipmapLinearFilter,
    wrapS: RepeatWrapping,
    wrapT: ClampToEdgeWrapping,
    depthBuffer: false,
  });
  const plane = new Mesh(
    new PlaneGeometry(2, 2),
    new ShaderMaterial({
      depthTest: false,
      vertexShader: patternVertex,
      fragmentShader: patternFragment,
    }),
  );
  const scene = new Scene();
  scene.add(plane);
  renderer.setRenderTarget(target);
  renderer.render(scene, new Camera());
  renderer.setRenderTarget(null);
  plane.geometry.dispose();
  plane.material.dispose();
  return target;
}
