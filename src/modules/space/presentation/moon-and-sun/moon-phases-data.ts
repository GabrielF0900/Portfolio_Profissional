export interface MoonPhase {
  name: string;
  /** Posição no ciclo: 0 é a Lua nova e 0,5 é a Lua cheia. */
  cyclePosition: number;
}

export const moonPhasesData: readonly MoonPhase[] = [
  { name: "Lua nova", cyclePosition: 0 },
  { name: "Lua crescente", cyclePosition: 0.115 },
  { name: "Quarto crescente", cyclePosition: 0.25 },
  { name: "Crescente gibosa", cyclePosition: 0.385 },
  { name: "Lua cheia", cyclePosition: 0.5 },
  { name: "Lua de sangue", cyclePosition: 0.5 },
  { name: "Minguante gibosa", cyclePosition: 0.615 },
  { name: "Quarto minguante", cyclePosition: 0.75 },
  { name: "Lua minguante", cyclePosition: 0.885 },
];

export const FULL_MOON_INDEX = 4;
export const BLOOD_MOON_INDEX = 5;
