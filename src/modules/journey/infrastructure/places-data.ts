import type { GeographicPoint } from "@/shared/three/geographic-coordinates";

export interface Place extends GeographicPoint {
  name: string;
}

export const SALVADOR: Place = { name: "Salvador, BA", latitude: -12.97, longitude: -38.5 };
/** Região sa-east-1 da AWS. */
export const SAO_PAULO: Place = { name: "São Paulo, SP", latitude: -23.55, longitude: -46.63 };
