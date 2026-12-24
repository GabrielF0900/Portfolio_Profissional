import type { Group, Matrix4, Texture } from "three";
import { createLightDust } from "@/shared/three/station/light-dust";
import {
  OrbitalStation,
  type DetailTarget,
  type StationFrame,
} from "@/shared/three/station/OrbitalStation";
import type { StationContext } from "@/shared/three/station/station-context";
import type { ContactCorner } from "../contact-layout";
import { createContactThreads, createGroundLight } from "./contact-threads";
import type { ContactObject } from "./ContactObject";
import { Envelope } from "./Envelope";
import { GitHubMark } from "./GitHubMark";
import { LinkedInPlaque } from "./LinkedInPlaque";
import { ResumeSheet } from "./ResumeSheet";
import driftingDustMotion from "./shaders/drifting-dust.chunk.glsl";

const corners: readonly ContactCorner[] = [
  { side: -1, row: "top" },
  { side: 1, row: "top" },
  { side: -1, row: "bottom" },
  { side: 1, row: "bottom" },
];
/** A partir daqui os objetos já estão no lugar e podem ser clicados. */
const CLICKABLE_OPACITY = 0.8;

/** Quatro caminhos de contato em 3D, ligados a Salvador por fios de luz. */
export class ContactPathsStation extends OrbitalStation {
  private readonly paths: readonly ContactObject[];
  private readonly wideThreads: Group;
  private readonly narrowThreads: Group;

  constructor(context: StationContext, placement: Matrix4, resumePage: Texture) {
    super(context, placement);
    const { opacity } = this;
    const [topLeft, topRight, bottomLeft, bottomRight] = corners;
    this.paths = [
      new Envelope(context, {
        id: "contact-email", title: "E-mail", detail: "Canal direto", corner: topLeft, order: 0,
      }),
      new LinkedInPlaque(context, {
        id: "contact-linkedin", title: "LinkedIn", detail: "gabrielfalcaodev", corner: topRight, order: 1,
      }),
      new GitHubMark(context, {
        id: "contact-github", title: "GitHub", detail: "GabrielF0900", corner: bottomLeft, order: 2,
      }),
      new ResumeSheet(
        context,
        { id: "contact-resume", title: "Currículo", detail: "Baixar em PDF", corner: bottomRight, order: 3 },
        resumePage,
      ),
    ];
    this.wideThreads = createContactThreads(context, opacity, corners, false);
    this.narrowThreads = createContactThreads(context, opacity, corners, true);
    this.object.add(
      createGroundLight(context, opacity),
      this.wideThreads,
      this.narrowThreads,
      createLightDust(context, {
        motion: driftingDustMotion,
        count: context.isCompact ? 30 : 80,
        color: [0.5, 0.8, 1],
        size: 6,
        opacity,
      }),
      ...this.paths.map(({ object }) => object),
    );
  }

  override get detailTargets(): readonly DetailTarget[] {
    if (this.opacity.value < CLICKABLE_OPACITY) return [];
    return this.paths.map(({ detailTarget }) => detailTarget);
  }

  protected animate(frame: StationFrame): void {
    const { isNarrow } = frame.viewport;
    this.wideThreads.visible = !isNarrow;
    this.narrowThreads.visible = isNarrow;
    this.paths.forEach((path) => path.update(frame, this.opacity.value));
  }
}
