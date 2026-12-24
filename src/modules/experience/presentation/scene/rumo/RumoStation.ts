import type { Matrix4, Texture } from "three";
import {
  OrbitalStation,
  type DetailTarget,
  type StationFrame,
} from "@/shared/three/station/OrbitalStation";
import type { StationContext } from "@/shared/three/station/station-context";
import type { StationLabel } from "@/shared/three/station/StationLabel";
import { Compass } from "./Compass";
import { FloatingLetter } from "./FloatingLetter";

const CLICKABLE_OPACITY = 0.6;

/** Rumo: a bússola com os 70 guias e a carta de recomendação que o projeto rendeu. */
export class RumoStation extends OrbitalStation {
  private readonly compass: Compass;
  private readonly letter: FloatingLetter;
  private readonly letterLabel: StationLabel;

  constructor(context: StationContext, placement: Matrix4, letterPage: Texture) {
    super(context, placement);
    this.compass = new Compass(context, this.opacity);
    this.letter = new FloatingLetter(context, this.opacity, letterPage);
    this.object.add(this.compass.object, this.letter.object);
    this.addLabel({
      title: "Rumo",
      detail: "70 guias em seis áreas",
      position: [0, -0.655, 0.34],
      width: 0.8,
    });
    this.letterLabel = this.addLabel({
      title: "Carta",
      detail: "de recomendação",
      position: [1.02, -0.4, 0.34],
      width: 0.54,
    });
  }

  override get detailTargets(): readonly DetailTarget[] {
    return this.opacity.value > CLICKABLE_OPACITY ? [this.letter.target] : [];
  }

  protected animate(frame: StationFrame): void {
    this.compass.update(frame);
    this.letter.update(frame);
    this.letterLabel.object.visible = !frame.viewport.isNarrow;
  }
}
