/** Nebulosas e Andrômeda são calculadas uma única vez na placa de vídeo e guardadas em textura. */
import {
  BackSide,
  BoxGeometry,
  Camera,
  CubeCamera,
  LinearFilter,
  LinearMipmapLinearFilter,
  MathUtils,
  Mesh,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  Vector3,
  WebGLCubeRenderTarget,
  WebGLRenderTarget,
  type CubeTexture,
  type Texture,
  type WebGLRenderer,
} from "three";
import { nebulaeData } from "./nebulae-data";
import andromedaBakeFragment from "./shaders/andromeda-bake.frag.glsl";
import andromedaBakeVertex from "./shaders/andromeda-bake.vert.glsl";
import fractalNoiseChunk from "./shaders/fractal-noise.chunk.glsl";
import nebulaeBakeFragment from "./shaders/nebulae-bake.frag.glsl";
import nebulaeBakeVertex from "./shaders/nebulae-bake.vert.glsl";

function toSkyDirection(yawDegrees: number, pitchDegrees: number): Vector3 {
  const yaw = MathUtils.degToRad(yawDegrees);
  const pitch = MathUtils.degToRad(pitchDegrees);
  return new Vector3(
    Math.sin(yaw) * Math.cos(pitch),
    Math.sin(pitch),
    -Math.cos(yaw) * Math.cos(pitch),
  );
}

export function bakeNebulae(renderer: WebGLRenderer, size: number): CubeTexture {
  const box = new Mesh(
    new BoxGeometry(2, 2, 2),
    new ShaderMaterial({
      side: BackSide,
      depthWrite: false,
      uniforms: {
        uDirections: { value: nebulaeData.map(({ yaw, pitch }) => toSkyDirection(yaw, pitch)) },
        uShapes: {
          value: nebulaeData.map((n) => new Vector3(n.aperture, n.strength, n.seed)),
        },
        uInnerColors: { value: nebulaeData.map((n) => new Vector3(...n.innerColor)) },
        uOuterColors: { value: nebulaeData.map((n) => new Vector3(...n.outerColor)) },
      },
      vertexShader: nebulaeBakeVertex,
      fragmentShader: fractalNoiseChunk + nebulaeBakeFragment,
    }),
  );
  const scene = new Scene();
  scene.add(box);

  const target = new WebGLCubeRenderTarget(size, {
    generateMipmaps: false,
    minFilter: LinearFilter,
  });
  new CubeCamera(0.1, 10, target).update(renderer, scene);

  box.geometry.dispose();
  box.material.dispose();
  return target.texture;
}

export function bakeAndromeda(renderer: WebGLRenderer, width: number): Texture {
  const plane = new Mesh(
    new PlaneGeometry(2, 2),
    new ShaderMaterial({
      depthTest: false,
      vertexShader: andromedaBakeVertex,
      fragmentShader: fractalNoiseChunk + andromedaBakeFragment,
    }),
  );
  const scene = new Scene();
  scene.add(plane);

  const target = new WebGLRenderTarget(width, width / 2, {
    generateMipmaps: true,
    minFilter: LinearMipmapLinearFilter,
    depthBuffer: false,
  });
  renderer.setRenderTarget(target);
  renderer.render(scene, new Camera());
  renderer.setRenderTarget(null);

  plane.geometry.dispose();
  plane.material.dispose();
  return target.texture;
}
