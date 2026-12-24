import {
  DoubleSide,
  Group,
  Mesh,
  PlaneGeometry,
  ShaderMaterial,
  Vector3,
  type IUniform,
} from "three";
import { smoothStep } from "@/shared/math/interpolation";
import { createLightPlane } from "@/shared/three/station/light-plane";
import type { DetailTarget, StationFrame } from "@/shared/three/station/OrbitalStation";
import planeVertex from "@/shared/three/station/shaders/plane.vert.glsl";
import type { StationContext } from "@/shared/three/station/station-context";
import type {
  ProjectCardData,
  ProjectScreen,
} from "../../../infrastructure/project-cards-data";
import { paintProjectCard } from "./paint-project-card";
import cardLink from "./shaders/card-link.chunk.glsl";
import chatScreen from "./shaders/chat-screen.chunk.glsl";
import moodScreen from "./shaders/mood-screen.chunk.glsl";
import progressScreen from "./shaders/progress-screen.chunk.glsl";
import projectCardFragment from "./shaders/project-card.frag.glsl";
import screenShapes from "./shaders/screen-shapes.chunk.glsl";

const WIDTH = 0.76;
const HEIGHT = 0.594;
const FOCUS_SPEED = 9;

const screenShaders: Readonly<Record<ProjectScreen, string>> = {
  progress: progressScreen,
  chat: chatScreen,
  mood: moodScreen,
};

/** Cartão clicável de um projeto, ligado à estação por um feixe de dados. */
export class ProjectCard {
  readonly object = new Group();
  private readonly card: Mesh<PlaneGeometry, ShaderMaterial>;
  private focus = 0;

  constructor(
    context: StationContext,
    private readonly opacity: IUniform<number>,
    private readonly data: ProjectCardData,
    private readonly index: number,
    private readonly position: { x: number; y: number },
  ) {
    this.card = new Mesh(
      new PlaneGeometry(WIDTH, HEIGHT),
      new ShaderMaterial({
        uniforms: {
          uTime: context.uniforms.uTime,
          uCardMap: { value: paintProjectCard(data, context.fontFamily) },
          uOpacity: opacity,
          uPresence: { value: 1 },
          uHighlight: { value: 0 },
          uIndex: { value: index },
        },
        transparent: true,
        depthWrite: false,
        side: DoubleSide,
        vertexShader: planeVertex,
        fragmentShader: screenShapes + screenShaders[data.screen] + projectCardFragment,
      }),
    );
    this.card.renderOrder = 6;
    this.object.add(this.card, this.createLink(context));
  }

  get target(): DetailTarget {
    return {
      id: this.data.slug,
      object: this.card,
      halfWidth: WIDTH / 2,
      halfHeight: HEIGHT / 2,
    };
  }

  update({ time, deltaSeconds, viewport, focusedDetail }: StationFrame): void {
    const { card, index, position } = this;
    const { isNarrow } = viewport;
    const isFocused = focusedDetail === this.data.slug;
    const presence = smoothStep(this.opacity.value * 1.7 - 0.25 * index - 0.1);
    this.focus += (Number(isFocused) - this.focus) * (1 - Math.exp(-deltaSeconds * FOCUS_SPEED));

    card.material.uniforms.uPresence.value = presence;
    card.material.uniforms.uHighlight.value = this.focus;
    card.scale.setScalar((0.8 + 0.2 * presence + 0.06 * this.focus) * (isNarrow ? 0.86 : 1));
    card.position.set(
      position.x,
      position.y - (isNarrow && index < 2 ? 0.05 : 0) + Math.sin(time * 0.7 + index * 2) * 0.012,
      0.1 + this.focus * 0.05,
    );
    const facingCenter = position.x < 0 ? 0.16 : -0.16;
    card.rotation.y =
      (facingCenter + Math.sin(time * 0.4 + index) * 0.05) * (1 - this.focus * 0.8);
    card.rotation.x = Math.sin(time * 0.33 + index * 1.7) * 0.03;
  }

  private createLink(context: StationContext): Mesh {
    const { x, y } = this.position;
    const start = new Vector3(x * 0.1, y * 0.12, 0.05);
    const end = new Vector3(x - Math.sign(x) * 0.34, y * 0.8, 0.08);
    const link = createLightPlane(context, {
      shape: cardLink,
      color: [0.42, 0.72, 1],
      size: [1, 0.07],
      opacity: this.opacity,
    });
    link.position.copy(start).add(end).multiplyScalar(0.5);
    link.scale.x = start.distanceTo(end);
    link.rotation.z = Math.atan2(end.y - start.y, end.x - start.x);
    return link;
  }
}
