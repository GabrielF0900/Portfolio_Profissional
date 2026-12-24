import type { BufferGeometry } from "three";
import { createLogoGeometry, SYMBOL_SIZE } from "@/shared/three/logos/logo-geometry";
import type { TechnologyId } from "../../../domain/technology";
import { createLineIconGeometry } from "./line-icon-geometry";
import { technologyLogosData } from "./technology-logos-data";
import { technologyColorsData, technologyIconsData } from "./technology-symbols-data";

/** Peça 3D de uma tecnologia: a marca dela ou, sem marca, um ícone de linha. */
export function createTechnologySymbol(id: TechnologyId, isCompact: boolean): BufferGeometry {
  const color = technologyColorsData[id];
  const logo = technologyLogosData[id];
  if (logo) return createLogoGeometry(logo, color, isCompact);
  return createLineIconGeometry(technologyIconsData[id] ?? "network", {
    color: typeof color === "function" ? color(0, 0) : color,
    size: SYMBOL_SIZE,
    thickness: 0.012,
    isCompact,
  });
}
