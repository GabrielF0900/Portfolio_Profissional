import { Group, type Vector3 } from "three";
import type { FrameContext } from "../frame-context";
import { StarMarker } from "../station/StarMarker";
import type { StationContext } from "../station/station-context";

export interface StarSet {
  names: readonly string[];
  /** Altura de cada nome em relação à estrela. Negativa fica embaixo dela. */
  nameOffsets: readonly number[];
  nameScale: number;
}

export interface OverviewStarsOptions {
  positions: readonly Vector3[];
  size: number;
  wide: StarSet;
  /** No celular os nomes são curtos. */
  narrow: StarSet;
  hasNamesOverPlanet?: boolean;
}

/** Na visão geral de uma seção, cada estação é uma estrela com nome. */
export class OverviewStars {
  readonly object = new Group();
  private readonly wide: readonly StarMarker[];
  private readonly narrow: readonly StarMarker[];

  constructor(
    context: StationContext,
    private readonly options: OverviewStarsOptions,
  ) {
    const { positions, size, hasNamesOverPlanet: hasNameOverPlanet } = options;
    const createStars = ({ names }: StarSet) =>
      positions.map(
        (position, index) =>
          new StarMarker(context, { name: names[index], index, position, size, hasNameOverPlanet }),
      );
    this.wide = createStars(options.wide);
    this.narrow = createStars(options.narrow);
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
    updateSet(this.wide, this.options.wide, !viewport.isNarrow);
    updateSet(this.narrow, this.options.narrow, viewport.isNarrow);
  }
}
