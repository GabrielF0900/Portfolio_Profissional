export type PlanetId =
  | "mercury"
  | "venus"
  | "mars"
  | "jupiter"
  | "saturn"
  | "uranus"
  | "neptune";

export interface Planet {
  id: PlanetId;
  name: string;
  /** Tamanho em relação à Terra, para a legenda. */
  comparison: string;
  /** Cores do ícone, do lado claro para o escuro. */
  iconColors: readonly [string, string];
  /** Inclinação do eixo na tela, em graus. */
  axialTilt: number;
  /** Voltas por minuto na tela. Júpiter e Saturno giram mais rápido, como no céu real. */
  spin: number;
  /** Brilho da atmosfera na borda. */
  haloColor: readonly [number, number, number];
  hasRings?: boolean;
  /** Ponto do céu em que o planeta aparece ao longe, em graus a partir de Andrômeda. */
  distantView?: { yaw: number; pitch: number; radius: number };
}

/** Do mais perto ao mais distante do Sol. A Terra é a própria cena. */
export const planetsData: readonly Planet[] = [
  {
    id: "mercury", name: "Mercúrio", comparison: "Quase três vezes menor que a Terra",
    iconColors: ["#cbbfb2", "#6d635b"], axialTilt: 0, spin: 0.35, haloColor: [0.05, 0.045, 0.04],
  },
  {
    id: "venus", name: "Vênus", comparison: "Quase do tamanho da Terra",
    iconColors: ["#ffe9b8", "#c98a3c"], axialTilt: -3, spin: -0.4, haloColor: [0.6, 0.44, 0.2],
    distantView: { yaw: -31, pitch: -9, radius: 0.012 },
  },
  {
    id: "mars", name: "Marte", comparison: "Metade do diâmetro da Terra",
    iconColors: ["#f29a63", "#9b3b1b"], axialTilt: 25, spin: 0.6, haloColor: [0.34, 0.2, 0.13],
    distantView: { yaw: 33, pitch: -5, radius: 0.012 },
  },
  {
    id: "jupiter", name: "Júpiter", comparison: "Onze vezes o diâmetro da Terra",
    iconColors: ["#f6dcb8", "#a8623a"], axialTilt: 3, spin: 1, haloColor: [0.3, 0.25, 0.2],
    distantView: { yaw: 21, pitch: 7.5, radius: 0.024 },
  },
  {
    id: "saturn", name: "Saturno", comparison: "Nove vezes o diâmetro da Terra",
    iconColors: ["#ffe7ae", "#b98a4a"], axialTilt: 24, spin: 0.9, haloColor: [0.3, 0.25, 0.16],
    hasRings: true,
    distantView: { yaw: -19, pitch: 9, radius: 0.017 },
  },
  {
    id: "uranus", name: "Urano", comparison: "Quatro vezes o diâmetro da Terra",
    iconColors: ["#d3fbff", "#5fb3c4"], axialTilt: 82, spin: 0.7, haloColor: [0.2, 0.42, 0.46],
  },
  {
    id: "neptune", name: "Netuno", comparison: "Quase quatro vezes o diâmetro da Terra",
    iconColors: ["#8fb8ff", "#2346b8"], axialTilt: 28, spin: 0.7, haloColor: [0.12, 0.26, 0.7],
  },
];
