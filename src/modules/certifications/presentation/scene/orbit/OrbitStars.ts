import { Group } from "three";
import type { FrameContext } from "@/shared/three/frame-context";
import { StarMarker } from "@/shared/three/station/StarMarker";
import type { StationContext } from "@/shared/three/station/station-context";
import { stationPositions } from "../constellation-layout";

interface StarSet {
  names: readonly string[];
  /** Altura de cada nome, para não se cruzarem com a órbita. */
  nameOffsets: readonly number[];
  nameScale: number;
}

const STAR_SIZE = 3.2;
const wideStars: StarSet = {
  names: ["Solutions Architect", "Cloud Practitioner", "AWS re/Start", "Em estudo", "Demais"],
  nameOffsets: [0.024, 0.03, 0.05, 0.03, 0.024],
  nameScale: 4.3,
};
const narrowStars: StarSet = {
  names: ["SAA-C03", "CLF-C02", "re/Start", "Em estudo", "Demais"],
  nameOffsets: [0.03, 0.034, 0.06, 0.034, 0.03],
  nameScale: 5.4,
};

/** Na visão geral, cada satélite é uma estrela com nome. No celular os nomes são curtos. */
export class OrbitStars {
  readonly object = new Group();
  private readonly wide: readonly StarMarker[];
  private readonly narrow: readonly StarMarker[];

  constructor(context: StationContext) {
    const createStars = ({ names }: StarSet) =>
      stationPositions.map(
        (position, index) =>
          new StarMarker(context, { name: names[index], index, position, size: STAR_SIZE }),
      );
    this.wide = createStars(wideStars);
    this.narrow = createStars(narrowStars);
    this.object.add(...[...this.wide, ...this.narrow].map(({ object }) => object));
  }

  update({ deltaSeconds, viewport }: FrameContext, areLit: boolean): void {
    const updateSet = (stars: readonly StarMarker[], set: StarSet, isInUse: boolean) =>
      stars.forEach((star, index) =>
        star.update(deltaSeconds, {
          brightness: areLit && isInUse ? 1 : 0,
          showsName: true,
          nameScale: set.nameScale,
          nameOffset: set.nameOffsets[index],
        }),
      );
    updateSet(this.wide, wideStars, !viewport.isNarrow);
    updateSet(this.narrow, narrowStars, viewport.isNarrow);
  }
}
