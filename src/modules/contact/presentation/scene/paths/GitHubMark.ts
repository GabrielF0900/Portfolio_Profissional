import { Mesh } from "three";
import { githubLogo } from "@/shared/three/logos/github-logo";
import { createLogoGeometry, SYMBOL_SIZE } from "@/shared/three/logos/logo-geometry";
import { createLightPlane, type LightPlane } from "@/shared/three/station/light-plane";
import { createMetalMaterial, createSolidMesh } from "@/shared/three/station/metal";
import type { StationContext } from "@/shared/three/station/station-context";
import { cylinder, ring } from "@/shared/three/station/solid-shapes";
import { ContactObject, type ContactObjectOptions } from "./ContactObject";
import contributionRingShape from "./shaders/contribution-ring.chunk.glsl";

const LOGO_SIZE = 0.47;

/** GitHub: a marca em relevo, com os quadros de contribuição que se acendem em volta. */
export class GitHubMark extends ContactObject {
  private readonly contributions: LightPlane;

  constructor(context: StationContext, options: ContactObjectOptions) {
    super(context, options);
    this.contributions = createLightPlane(context, {
      shape: contributionRingShape,
      color: [0.24, 1, 0.5],
      size: [1, 1],
      opacity: this.opacity,
      renderOrder: 4,
    });
    this.contributions.position.z = -0.02;
    this.body.add(
      this.createSolid([
        cylinder([0.3, 0.3, 0.07], [0, 0, 0], [0.02, 0.03, 0.08], {
          sides: 72, turn: [Math.PI / 2, 0, 0],
        }),
        ring([0.3, 0.016], [0, 0, 0.03], [0.76, 0.84, 1]),
      ]),
      this.createLogo(context),
    );
    this.object.add(this.contributions);
  }

  protected animate(time: number, sway: number): void {
    this.contributions.rotation.z = time * 0.05 * sway;
  }

  private createLogo(context: StationContext): Mesh {
    const logo = createSolidMesh(
      createLogoGeometry(githubLogo, [1.6, 1.6, 1.62], context.isCompact),
      createMetalMaterial(context, this.opacity),
    );
    logo.scale.setScalar(LOGO_SIZE / SYMBOL_SIZE);
    logo.position.z = 0.05;
    return logo;
  }
}
