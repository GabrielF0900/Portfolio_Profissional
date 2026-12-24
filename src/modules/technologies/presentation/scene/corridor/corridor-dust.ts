import type { Points } from "three";
import { createLightDust } from "@/shared/three/station/light-dust";
import type { StationContext } from "@/shared/three/station/station-context";
import corridorDustMotion from "./shaders/corridor-dust.chunk.glsl";

export function createCorridorDust(context: StationContext): Points {
  return createLightDust(context, {
    motion: corridorDustMotion,
    count: context.isCompact ? 90 : 220,
    color: [0.45, 0.78, 1],
    size: 3.6,
    opacity: { value: 1 },
  });
}
