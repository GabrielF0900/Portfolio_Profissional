import {
  Color,
  DoubleSide,
  Group,
  Mesh,
  PlaneGeometry,
  ShaderMaterial,
  Vector4,
  type IUniform,
} from "three";
import { paintTexture } from "@/shared/three/canvas-texture";
import { createImagePanel, type ImagePanel } from "@/shared/three/station/image-panel";
import type { DetailTarget } from "@/shared/three/station/OrbitalStation";
import planeVertex from "@/shared/three/station/shaders/plane.vert.glsl";
import type { StationContext } from "@/shared/three/station/station-context";
import type { ArchitectureNetwork, ProjectArchitecture } from "../../../domain/project-architecture";
import { architectureColors } from "./architecture-colors";
import networkFrames from "./shaders/network-frames.chunk.glsl";
import noNetwork from "./shaders/no-network.chunk.glsl";
import platformFragment from "./shaders/platform.frag.glsl";
import roundedBoxDistance from "./shaders/rounded-box-distance.chunk.glsl";

const SIZE = [3.02, 1.9] as const;
/** Área clicável, um pouco menor que a plataforma. */
const CLICKABLE_HALF_SIZE = { halfWidth: 1.4, halfHeight: 0.84 };
const FOCUS_SPEED = 9;
const NAME_SIZE = [0.62, 0.116] as const;
const lyingDown = -Math.PI / 2;

/** Clareia a cor da rede para o nome ser legível sobre a plataforma. */
function toTextColor(network: ArchitectureNetwork): string {
  const channels = architectureColors[network.color].map((value) => Math.round(150 + 105 * value));
  return `rgb(${channels.join()})`;
}

/** Base iluminada em que os serviços ficam apoiados, com as redes desenhadas no chão. */
export class ArchitecturePlatform {
  readonly object = new Group();
  private readonly floor: Mesh<PlaneGeometry, ShaderMaterial>;
  private readonly highlight = { value: 0 };

  constructor(
    private readonly context: StationContext,
    private readonly opacity: IUniform<number>,
    private readonly architecture: ProjectArchitecture,
  ) {
    this.floor = this.createFloor();
    this.object.add(this.floor, ...architecture.networks.map((network) => this.createName(network)));
  }

  get target(): DetailTarget {
    return { id: this.architecture.projectSlug, object: this.floor, ...CLICKABLE_HALF_SIZE };
  }

  /** De 0 a 1, conforme a pessoa aponta para a plataforma. */
  get focus(): number {
    return this.highlight.value;
  }

  update(deltaSeconds: number, isFocused: boolean): void {
    this.highlight.value +=
      (Number(isFocused) - this.highlight.value) * (1 - Math.exp(-deltaSeconds * FOCUS_SPEED));
  }

  private createFloor(): Mesh<PlaneGeometry, ShaderMaterial> {
    const { networks, accent } = this.architecture;
    const hasNetworks = networks.length > 0;
    const floor = new Mesh(
      new PlaneGeometry(...SIZE),
      new ShaderMaterial({
        defines: hasNetworks ? { NETWORK_COUNT: networks.length } : {},
        uniforms: {
          uTime: this.context.uniforms.uTime,
          uOpacity: this.opacity,
          uHighlight: this.highlight,
          uAccent: { value: new Color(...architectureColors[accent]) },
          uNetworks: {
            value: networks.map(
              ({ center: [x, z], size: [width, depth] }) =>
                new Vector4(x, -z, width / 2, depth / 2),
            ),
          },
          uNetworkColors: {
            value: networks.map(({ color }) => new Color(...architectureColors[color])),
          },
        },
        transparent: true,
        depthWrite: false,
        side: DoubleSide,
        vertexShader: planeVertex,
        fragmentShader: [
          "uniform float uTime;",
          roundedBoxDistance,
          hasNetworks ? networkFrames : noNetwork,
          platformFragment,
        ].join("\n"),
      }),
    );
    floor.rotation.x = lyingDown;
    floor.renderOrder = 3.2;
    return floor;
  }

  private createName(network: ArchitectureNetwork): ImagePanel {
    const texture = paintTexture(512, 96, (canvas) => {
      canvas.font = `700 58px ${this.context.fontFamily}`;
      canvas.textAlign = "center";
      canvas.fillStyle = toTextColor(network);
      canvas.fillText(network.name, 256, 68);
    });
    const name = createImagePanel(texture, NAME_SIZE, this.opacity, 3.35);
    const [x, z] = network.namePosition;
    name.position.set(x, 0.006, z);
    name.rotation.x = lyingDown;
    return name;
  }
}
