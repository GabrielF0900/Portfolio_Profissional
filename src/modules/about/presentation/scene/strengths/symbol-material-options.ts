import { DoubleSide } from "three";
import { additiveMaterialOptions } from "@/shared/three/additive-material-options";

/** As camadas se somam na ordem de desenho, sem disputar profundidade. */
export const symbolGlowOptions = { ...additiveMaterialOptions, depthTest: false } as const;

export const symbolPanelOptions = {
  transparent: true,
  depthWrite: false,
  depthTest: false,
  side: DoubleSide,
} as const;
