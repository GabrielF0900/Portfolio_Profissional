import type { AboutStop } from "../../domain/about-stop";
import { DAWN_HEADING, PORTRAIT_HEADING, VIEWPOINT } from "./salvador-layout";

/** Ângulos em graus. O rumo zero é o norte da cena. */
export interface SalvadorCameraPose {
  x: number;
  y: number;
  z: number;
  heading: number;
  elevation: number;
  /** Em tela estreita, a abertura da lente e a subida da imagem, que abre espaço para o texto. */
  narrowFieldOfView: number;
  narrowLift: number;
}

const seaView = {
  x: VIEWPOINT.x,
  y: VIEWPOINT.y,
  z: VIEWPOINT.z,
  narrowFieldOfView: 58,
  narrowLift: 0.36,
};

export const salvadorCameraPoses: Readonly<Record<AboutStop, SalvadorCameraPose>> = {
  arrival: { ...seaView, y: 3.1, z: 11, heading: 20, elevation: 4.2 },
  portrait: {
    ...seaView,
    heading: PORTRAIT_HEADING,
    elevation: 1.2,
    narrowFieldOfView: 63,
    narrowLift: 0.47,
  },
  "cloud-first": { ...seaView, heading: -66, elevation: 14 },
  "attention-to-detail": { ...seaView, heading: -104, elevation: 14 },
  "agile-culture": { ...seaView, heading: -142, elevation: 14 },
  goal: {
    ...seaView,
    heading: DAWN_HEADING,
    elevation: 3.2,
    narrowFieldOfView: 66,
    narrowLift: 0.5,
  },
};

/** Acima das nuvens, onde a chegada começa. */
export const aboveTheClouds: SalvadorCameraPose = {
  ...seaView,
  x: -34,
  y: 215,
  z: 215,
  heading: 12,
  elevation: -15,
};
