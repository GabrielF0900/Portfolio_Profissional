import { OverviewStars } from "@/shared/three/orbital-section/OverviewStars";
import type { StationContext } from "@/shared/three/station/station-context";
import { stationPositions } from "../constellation-layout";

/** Na visão geral, uma estrela com o nome de cada satélite, sem cruzar com a órbita. */
export function createOrbitStars(context: StationContext): OverviewStars {
  return new OverviewStars(context, {
    positions: stationPositions,
    size: 3.2,
    hasNamesOverPlanet: true,
    wide: {
      names: ["Solutions Architect", "Cloud Practitioner", "AWS re/Start", "Em estudo", "Demais"],
      nameOffsets: [0.024, 0.03, 0.05, 0.03, 0.024],
      nameScale: 4.3,
    },
    narrow: {
      names: ["SAA-C03", "CLF-C02", "re/Start", "Em estudo", "Demais"],
      nameOffsets: [0.03, 0.034, 0.06, 0.034, 0.03],
      nameScale: 5.4,
    },
  });
}
