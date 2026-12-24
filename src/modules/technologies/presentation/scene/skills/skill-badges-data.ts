import type { Rgb } from "@/shared/three/merge-colored-geometries";
import type { SkillId } from "../../../domain/skill";
import type { LineIconName } from "../symbols/line-icons-data";

const CYAN: Rgb = [0.16, 0.7, 1];
const AMBER: Rgb = [1, 0.58, 0.16];
const GREEN: Rgb = [0.16, 1, 0.62];
const PINK: Rgb = [1, 0.36, 0.86];

/** Ícone e cor de cada habilidade. */
export const skillBadgesData: Readonly<Record<SkillId, { icon: LineIconName; color: Rgb }>> = {
  communication: { icon: "chat", color: CYAN },
  teamwork: { icon: "team", color: AMBER },
  "problem-solving": { icon: "puzzle", color: GREEN },
  "critical-thinking": { icon: "brain", color: PINK },
  adaptability: { icon: "waypoints", color: CYAN },
  "technical-leadership": { icon: "star", color: AMBER },
  "time-management": { icon: "clock", color: GREEN },
  "continuous-learning": { icon: "book", color: PINK },
};
