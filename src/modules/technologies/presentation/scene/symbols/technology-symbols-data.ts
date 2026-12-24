import { clamp, lerp } from "@/shared/math/interpolation";
import type { TechnologyAreaId, TechnologyId } from "../../../domain/technology";
import type { Rgb } from "@/shared/three/merge-colored-geometries";
import type { LineIconName } from "./line-icons-data";
import type { LogoColor } from "@/shared/three/logos/logo-geometry";

const SPRING_GREEN: Rgb = [0.3, 0.92, 0.22];

/** Do arco no alto até as pontas, embaixo. */
const antigravityColors: readonly Rgb[] = [
  [1.25, 0.5, 0.14],
  [1.15, 0.92, 0.2],
  [0.2, 0.95, 0.5],
  [0.16, 0.5, 1.3],
  [0.16, 0.46, 1.3],
];

/** Mistura as cores vizinhas de uma lista. A posição vai de 0 a 1. */
function getColorAlong(colors: readonly Rgb[], position: number): Rgb {
  const scaled = clamp(position) * (colors.length - 1);
  const index = Math.min(Math.floor(scaled), colors.length - 2);
  const mix = (channel: 0 | 1 | 2) =>
    lerp(colors[index][channel], colors[index + 1][channel], scaled - index);
  return [mix(0), mix(1), mix(2)];
}

/** Cor da luz e das bordas de cada rack. */
export const areaColorsData: Readonly<Record<TechnologyAreaId, Rgb>> = {
  "backend-java": [1, 0.56, 0.18],
  "distributed-systems": [0.2, 1, 0.66],
  "cloud-infrastructure": [0.2, 0.68, 1],
  tools: [0.68, 0.42, 1],
  frontend: [1, 0.32, 0.6],
};

/** Cor de cada marca. Acima de 1, ela também emite um pouco de luz. */
export const technologyColorsData: Readonly<Record<TechnologyId, LogoColor>> = {
  java: [1.12, 0.42, 0.12],
  "spring-boot": SPRING_GREEN,
  "spring-security": SPRING_GREEN,
  postgresql: [0.26, 0.58, 1.15],
  jwt: (index) => (index % 2 ? [0.3, 0.85, 1.1] : [1.1, 0.3, 0.85]),
  microservices: [0.4, 1.2, 2],
  "netflix-eureka": [1.25, 0.08, 0.12],
  openfeign: [1.9, 1.05, 0.35],
  "spring-cloud-config": SPRING_GREEN,
  /* o sorriso laranja fica embaixo das letras */
  aws: (_, height) => (height > 0.66 ? [1.35, 0.62, 0.05] : [1, 1, 1.08]),
  docker: [0.1, 0.62, 1.2],
  kubernetes: [0.2, 0.48, 1.2],
  python: (index) => (index % 2 ? [1.15, 0.88, 0.16] : [0.2, 0.55, 1.05]),
  git: [1.2, 0.3, 0.12],
  github: [1, 1, 1.08],
  "vs-code": [0.08, 0.58, 1.15],
  antigravity: (_, height) => getColorAlong(antigravityColors, height),
  postman: [1.2, 0.42, 0.12],
  insomnia: [0.52, 0.34, 1.2],
  beekeeper: [1.9, 1.5, 0.3],
  jest: [1.1, 0.16, 0.3],
  figma: (index) =>
    (
      [
        [1.15, 0.3, 0.14],
        [1.1, 0.45, 0.4],
        [0.6, 0.34, 1.15],
        [0.1, 0.72, 1.15],
        [0.1, 0.95, 0.5],
      ] as const
    )[index % 5],
  nodejs: [0.34, 0.92, 0.24],
  nestjs: [1.2, 0.12, 0.32],
  typescript: [0.18, 0.5, 1.15],
  prisma: [0.72, 0.92, 1.12],
  "tailwind-css": [0.06, 0.9, 1.08],
  javascript: [1.15, 0.96, 0.12],
  html: [1.2, 0.34, 0.1],
  css: [0.12, 0.5, 1.15],
  react: [0.3, 0.98, 1.2],
};

/** Tecnologias sem marca própria usam um ícone de linha. */
export const technologyIconsData: Readonly<Partial<Record<TechnologyId, LineIconName>>> = {
  microservices: "network",
  openfeign: "flow",
  beekeeper: "database",
};
