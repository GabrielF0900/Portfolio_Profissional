import { Group, type IUniform } from "three";
import { Meteor, type MeteorPath } from "@/modules/space/scene";
import type { FrameContext } from "@/shared/three/frame-context";
import { toCompassDirection } from "../compass-direction";
import type { SalvadorCameraPose } from "../salvador-camera-poses-data";

const DISTANCE = 420;

/** Caminho no pedaço de céu que está livre do texto. */
function findPathInOpenSky(
  { camera, viewport }: FrameContext,
  { heading, elevation }: SalvadorCameraPose,
  brightness: number,
): MeteorPath {
  const { isNarrow } = viewport;
  const side = Math.random() < 0.5 ? -1 : 1;
  const offset = isNarrow ? -6 + Math.random() * 12 : -14 + Math.random() * 24;
  const height = elevation + (isNarrow ? 11 : 9) + Math.random() * (isNarrow ? 8 : 5);
  const width = side * (13 + Math.random() * 10);
  const place = (angle: number, pitch: number) =>
    toCompassDirection(heading + offset + angle, pitch, DISTANCE).add(camera.position);
  return {
    start: place(-width * 0.4, height),
    end: place(width * 0.6, height - 4 - Math.random() * 5),
    durationSeconds: 0.95 + Math.random() * 0.6,
    brightness,
  };
}

/** Dois meteoros que se revezam no céu de Salvador. */
export class ShootingStars {
  readonly object = new Group();
  private readonly bright: Meteor;
  private readonly faint: Meteor;

  constructor(
    time: IUniform<number>,
    private readonly dawn: IUniform<number>,
  ) {
    const size = 1;
    this.bright = new Meteor(time, {
      firstDelay: 2.2,
      minimumInterval: 4,
      intervalVariation: 5,
      size,
    });
    this.faint = new Meteor(time, {
      firstDelay: 2.2,
      minimumInterval: 9,
      intervalVariation: 9,
      size,
    });
    this.object.add(this.bright.object, this.faint.object);
  }

  update(frame: FrameContext, pose: SalvadorCameraPose, canAppear: boolean): void {
    const visibility = 1 - 0.45 * this.dawn.value;
    this.bright.update(frame, () =>
      canAppear ? findPathInOpenSky(frame, pose, visibility) : null,
    );
    this.faint.update(frame, () =>
      canAppear ? findPathInOpenSky(frame, pose, visibility * 0.6) : null,
    );
  }
}
