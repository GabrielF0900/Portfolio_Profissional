import {
  BoxGeometry,
  Group,
  Mesh,
  PlaneGeometry,
  ShaderMaterial,
  type CubeTexture,
  type IUniform,
  type WebGLRenderer,
} from "three";
import { additiveMaterialOptions } from "@/shared/three/additive-material-options";
import { disableFrustumCulling } from "@/shared/three/disable-frustum-culling";
import { bakeAndromeda, bakeNebulae } from "./bake-sky-textures";
import andromedaFragment from "./shaders/andromeda.frag.glsl";
import nebulaeFragment from "./shaders/nebulae.frag.glsl";
import skyLayerVertex from "./shaders/sky-layer.vert.glsl";
import type { SkyUniforms } from "./sky-uniforms";

const ANDROMEDA_DISTANCE = 50;
const ANDROMEDA_ANGULAR_SIZE = 0.19;
const ANDROMEDA_ROLL = 0.56;
const ANDROMEDA_COMPACT_SCALE = 0.72;

/** Fundo do céu: nebulosas, faixa de poeira e a galáxia de Andrômeda. */
export class DeepSky {
  readonly object = new Group();
  /** Nebulosas em volta de toda a cena, para quem precisar do mesmo céu. */
  readonly nebulaeMap: CubeTexture;

  constructor(
    renderer: WebGLRenderer,
    sky: SkyUniforms,
    time: IUniform<number>,
    isCompact: boolean,
  ) {
    this.nebulaeMap = bakeNebulae(renderer, isCompact ? 512 : 1024);
    const nebulae = new Mesh(
      new BoxGeometry(100, 100, 100),
      new ShaderMaterial({
        ...additiveMaterialOptions,
        uniforms: {
          ...sky,
          uNebulaeMap: { value: this.nebulaeMap },
        },
        vertexShader: skyLayerVertex,
        fragmentShader: nebulaeFragment,
      }),
    );
    nebulae.renderOrder = -5;

    const andromeda = new Mesh(
      this.createAndromedaGeometry(isCompact),
      new ShaderMaterial({
        ...additiveMaterialOptions,
        uniforms: {
          ...sky,
          uTime: time,
          uAndromedaMap: { value: bakeAndromeda(renderer, isCompact ? 1024 : 2560) },
        },
        vertexShader: skyLayerVertex,
        fragmentShader: andromedaFragment,
      }),
    );
    andromeda.renderOrder = -4;

    this.object.add(nebulae, andromeda);
    disableFrustumCulling(this.object);
  }

  private createAndromedaGeometry(isCompact: boolean): PlaneGeometry {
    const height = ANDROMEDA_DISTANCE * ANDROMEDA_ANGULAR_SIZE;
    const geometry = new PlaneGeometry(height * 2, height);
    geometry.rotateZ(ANDROMEDA_ROLL);
    if (isCompact) geometry.scale(ANDROMEDA_COMPACT_SCALE, ANDROMEDA_COMPACT_SCALE, 1);
    geometry.translate(0, 0, -ANDROMEDA_DISTANCE);
    return geometry;
  }
}
