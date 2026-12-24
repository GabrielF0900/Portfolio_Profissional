import { BLOOD_MOON_INDEX, type DiscPlacement, type MoonPlacement } from "@/modules/space/scene";
import type { JourneyPhase } from "../../application/journey-state";

interface ResponsivePlacement {
  wide: MoonPlacement | null;
  narrow: MoonPlacement | null;
}

const placements: Partial<Record<JourneyPhase, ResponsivePlacement>> = {
  welcome: { wide: { x: -0.3, y: -0.6, radius: 0.15, fixedPhase: 1 }, narrow: null },
  exploring: {
    wide: { x: -0.72, y: -0.3, radius: 0.2 },
    narrow: { x: -0.24, y: 0.735, radius: 0.08 },
  },
  experience: {
    wide: { x: 0.36, y: 0.6, radius: 0.115, fixedPhase: 2 },
    narrow: { x: -0.3, y: 0.735, radius: 0.066, fixedPhase: 2 },
  },
  certifications: {
    wide: { x: -0.225, y: -0.44, radius: 0.125, fixedPhase: 3 },
    narrow: { x: 0.74, y: -0.1, radius: 0.06, fixedPhase: 3 },
  },
  projects: {
    wide: { x: -0.235, y: -0.44, radius: 0.125, fixedPhase: 4 },
    narrow: { x: 0.74, y: -0.1, radius: 0.06, fixedPhase: 4 },
  },
  contact: {
    wide: { x: -0.3, y: -0.45, radius: 0.145, fixedPhase: BLOOD_MOON_INDEX },
    narrow: { x: 0.74, y: -0.1, radius: 0.066, fixedPhase: BLOOD_MOON_INDEX },
  },
};

/** Um planeta de perto ocupa o lugar da Lua, maior que ela. */
export function getPlanetPlacement(isNarrow: boolean, hasRings: boolean): DiscPlacement {
  const radius = isNarrow ? 0.1 : 0.27;
  const { x, y } = isNarrow ? { x: -0.24, y: 0.7 } : { x: -0.7, y: -0.2 };
  return { x, y, radius: hasRings ? radius * 0.72 : radius };
}

export function getMoonPlacement(phase: JourneyPhase, isNarrow: boolean): MoonPlacement | null {
  return placements[phase]?.[isNarrow ? "narrow" : "wide"] ?? null;
}
