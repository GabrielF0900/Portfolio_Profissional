import { Euler, Group, Matrix3, Matrix4, Mesh, ShaderMaterial, Vector4, type Texture } from "three";
import { createRockGeometry } from "@/modules/space/scene";
import { lightPathDefines } from "./light-path-textures";
import { CAPTURE_SECONDS, type SharedUniforms } from "./shared-uniforms";
import rockFragment from "./shaders/falling-rock.frag.glsl";
import rockVertex from "./shaders/falling-rock.vert.glsl";
import infallChunk from "./shaders/infall.chunk.glsl";
import lightPathsChunk from "./shaders/light-paths.chunk.glsl";

interface RockSetting {
  /** Distância e altura iniciais, em raios do horizonte. */
  distance: number;
  height: number;
  /** Ângulo inicial, contado a partir de quem observa. */
  angle: number;
  winding: number;
  size: number;
  /** Segundos entre a entrada desta rocha e o início da cena. */
  delay: number;
}

const rocksData: readonly RockSetting[] = [
  { distance: 12, height: 3.1, angle: 0.5, winding: 1.7, size: 0.34, delay: 1 },
  { distance: 13, height: 2.2, angle: 2.4, winding: 2.1, size: 0.26, delay: 5.5 },
  { distance: 11.5, height: 3.8, angle: -2.2, winding: 1.6, size: 0.4, delay: 9.5 },
  { distance: 12.5, height: 1.9, angle: 1.4, winding: 2.3, size: 0.22, delay: 13 },
];
const REPEAT_SECONDS = CAPTURE_SECONDS + 3;

class FallingRock {
  readonly object: Mesh;
  private readonly uniforms;
  private readonly rotation = new Euler();
  private readonly matrix = new Matrix4();
  private seconds: number;

  constructor(
    private readonly setting: RockSetting,
    seed: number,
    shared: SharedUniforms,
    pattern: Texture,
  ) {
    const { distance, height, winding, size, delay } = setting;
    this.seconds = -delay;
    this.uniforms = {
      ...shared,
      uDiskPattern: { value: pattern },
      uOrbit: { value: new Vector4(distance, 0, height, winding) },
      uSeconds: { value: 0 },
      uSize: { value: size },
      uSpin: { value: new Matrix3() },
    };
    this.object = new Mesh(
      createRockGeometry(seed, 14),
      new ShaderMaterial({
        transparent: true,
        defines: lightPathDefines,
        uniforms: this.uniforms,
        vertexShader: lightPathsChunk + infallChunk + rockVertex,
        fragmentShader: lightPathsChunk + rockFragment,
      }),
    );
    this.object.frustumCulled = false;
    this.object.renderOrder = 2;
  }

  update(deltaSeconds: number, viewLongitude: number): void {
    const wasWaiting = this.seconds < 0;
    this.seconds += deltaSeconds;
    if (this.seconds > REPEAT_SECONDS) this.seconds = 0;
    if (wasWaiting || this.seconds === 0) {
      this.uniforms.uOrbit.value.y = viewLongitude + this.setting.angle;
    }
    this.object.visible = this.seconds > 0 && this.seconds < CAPTURE_SECONDS;
    this.uniforms.uSeconds.value = this.seconds;
    this.rotation.set(this.seconds * 0.5, this.seconds * 0.31, this.setting.angle);
    this.uniforms.uSpin.value.setFromMatrix4(this.matrix.makeRotationFromEuler(this.rotation));
  }
}

/** Rochas em espiral, que esticam e esquentam até desaparecer. */
export class FallingRocks {
  readonly object = new Group();
  private readonly rocks: readonly FallingRock[];

  constructor(shared: SharedUniforms, pattern: Texture) {
    this.rocks = rocksData.map((setting, i) => new FallingRock(setting, 3.7 + i, shared, pattern));
    this.object.add(...this.rocks.map(({ object }) => object));
  }

  update(deltaSeconds: number, viewLongitude: number): void {
    this.rocks.forEach((rock) => rock.update(deltaSeconds, viewLongitude));
  }
}
