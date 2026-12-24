import { Group, type IUniform, type ShaderMaterial } from "three";
import { createImagePanel } from "@/shared/three/station/image-panel";
import { createLightPlane } from "@/shared/three/station/light-plane";
import { createMetalMesh } from "@/shared/three/station/metal";
import type { StationContext } from "@/shared/three/station/station-context";
import {
  getContainerGrowth,
  getLiftProgress,
  getPackageForm,
  getPackagePosition,
  getPackageScale,
  getTransformationSqueeze,
} from "./deployment-timeline";
import { paintCodeSheet } from "./paint-delivery-textures";
import { PORTAL_HEIGHT } from "./portal-layout";
import { createContainerParts } from "./portal-parts";
import packageGlow from "./shaders/package-glow.chunk.glsl";

const LIFT_HEIGHT = 0.46;
const SHEET_SIZE = [0.27, 0.2025] as const;

/** O código que vira build, depois contêiner, e sobe para a nuvem. */
export class DeliveryPackage {
  readonly object = new Group();
  private readonly sheets;
  private readonly container;

  constructor(context: StationContext, metal: ShaderMaterial, opacity: IUniform<number>) {
    const glow = createLightPlane(context, {
      shape: packageGlow,
      color: [0.4, 0.72, 1],
      size: [0.62, 0.42],
      opacity,
    });
    glow.position.z = -0.05;
    this.sheets = {
      source: createImagePanel(paintCodeSheet(false), SHEET_SIZE, opacity, 6),
      build: createImagePanel(paintCodeSheet(true), SHEET_SIZE, opacity, 6),
    };
    this.container = createMetalMesh(createContainerParts(), metal);
    this.container.rotation.x = 0.18;
    this.object.add(glow, this.sheets.source, this.sheets.build, this.container);
  }

  update(time: number, second: number): void {
    const form = getPackageForm(second);
    this.object.position.set(
      getPackagePosition(second),
      PORTAL_HEIGHT + getLiftProgress(second) * LIFT_HEIGHT,
      0.02,
    );
    this.object.scale.setScalar(getPackageScale(second));

    const width = 1 - getTransformationSqueeze(second) * 0.6;
    for (const [sheetForm, sheet] of Object.entries(this.sheets)) {
      sheet.visible = sheetForm === form;
      sheet.rotation.set(Math.sin(time * 1.3) * 0.08, -0.12, 0);
      sheet.scale.x = width;
    }
    this.container.visible = form === "container";
    this.container.rotation.y = -0.45 + Math.sin(time * 0.9) * 0.22;
    this.container.scale.setScalar(getContainerGrowth(second));
  }
}
