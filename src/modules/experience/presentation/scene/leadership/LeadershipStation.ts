import type { Matrix4 } from "three";
import { createMetalMaterial } from "@/shared/three/station/metal";
import { OrbitalStation, type StationFrame } from "@/shared/three/station/OrbitalStation";
import type { StationContext } from "@/shared/three/station/station-context";
import type { Achievement } from "./Achievement";
import { GrowthChart } from "./GrowthChart";
import { createPedestal } from "./pedestal";
import { QualityShield } from "./QualityShield";
import { Stopwatch } from "./Stopwatch";

const displays = [
  { x: -0.72, color: [1, 0.62, 0.3], title: "Deploy mais rápido", detail: "com automação" },
  { x: 0, color: [0.4, 0.7, 1], title: "Mais produtividade", detail: "com método ágil" },
  { x: 0.72, color: [0.35, 1, 0.75], title: "Mais qualidade", detail: "com revisão técnica" },
] as const;

/** Liderança na prática: três conquistas da equipe, cada uma em um pedestal. */
export class LeadershipStation extends OrbitalStation {
  private readonly achievements: readonly Achievement[];

  constructor(context: StationContext, placement: Matrix4) {
    super(context, placement);
    const { opacity } = this;
    const metal = createMetalMaterial(context, opacity);
    this.achievements = [
      new Stopwatch(context, metal, opacity),
      new GrowthChart(context, metal, opacity),
      new QualityShield(context, metal, opacity),
    ];
    displays.forEach(({ x, color, title, detail }, index) => {
      const pedestal = createPedestal(context, metal, { color, opacity });
      pedestal.add(this.achievements[index].object);
      pedestal.position.x = x;
      this.object.add(pedestal);
      this.addLabel({ title, detail, position: [x, -0.485, 0.12], width: 0.7 });
    });
  }

  protected animate(frame: StationFrame): void {
    this.achievements.forEach((achievement) => achievement.update(frame));
  }
}
