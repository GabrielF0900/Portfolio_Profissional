import { OverviewStars } from "@/shared/three/orbital-section/OverviewStars";
import type { StationContext } from "@/shared/three/station/station-context";
import { projectPositions } from "../projects-layout";

/** Na visão geral, uma estrela com o nome de cada projeto em destaque. */
export function createProjectStars(context: StationContext): OverviewStars {
  return new OverviewStars(context, {
    positions: projectPositions,
    size: 3,
    hasNamesOverPlanet: true,
    wide: {
      names: ["Pipeline de pedidos", "Kubernetes", "Spring Cloud", "SafeWallet", "CityShield"],
      nameOffsets: [-0.03, 0.047, 0.034, 0.034, 0.026],
      nameScale: 4.3,
    },
    narrow: {
      names: ["Pedidos", "Kubernetes", "Spring", "SafeWallet", "CityShield"],
      nameOffsets: [-0.034, 0.034, 0.052, 0.034, 0.03],
      nameScale: 5.4,
    },
  });
}
