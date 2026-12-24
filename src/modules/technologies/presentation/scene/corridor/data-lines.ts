import { CatmullRomCurve3, Color, DoubleSide, Group, Mesh, ShaderMaterial, TubeGeometry, Vector3 } from "three";
import type { Rgb } from "@/shared/three/merge-colored-geometries";
import type { StationContext } from "@/shared/three/station/station-context";
import { CORE_POSITION, CORRIDOR_END_Z } from "../datacenter-layout";
import { toneMapChunk } from "../shaders/corridor-chunks";
import surfaceVertex from "../shaders/surface.vert.glsl";
import dataLineFragment from "./shaders/data-line.frag.glsl";

interface DataLine {
  /** Distância do eixo do corredor. */
  x: number;
  phase: number;
  color: Rgb;
}

const lines: readonly DataLine[] = [
  { x: -1.3, phase: 0, color: [0.18, 0.6, 1] },
  { x: -1.16, phase: 0.4, color: [1, 0.56, 0.22] },
  { x: 1.16, phase: 0.7, color: [0.18, 0.6, 1] },
  { x: 1.3, phase: 0.2, color: [0.25, 1, 0.75] },
];
const CEILING_HEIGHT = 2.94;

/** Cabos que correm pelo teto e mergulham no núcleo, com dados passando por dentro. */
export function createDataLines({ uniforms }: StationContext): Group {
  const { y, z } = CORE_POSITION;
  const group = new Group();
  for (const { x, phase, color } of lines) {
    const path = new CatmullRomCurve3([
      new Vector3(x, CEILING_HEIGHT, 7),
      new Vector3(x, CEILING_HEIGHT, -8),
      new Vector3(x, CEILING_HEIGHT, -20),
      new Vector3(x, CEILING_HEIGHT, CORRIDOR_END_Z + 0.4),
      new Vector3(x * 1.6, 3.9, CORRIDOR_END_Z - 1.8),
      new Vector3(x * 1.5, 5, z),
      new Vector3(x * 0.7, 4.2, z - 2.2),
      new Vector3(0, y + 0.2, z - 0.5),
    ]);
    group.add(
      new Mesh(
        new TubeGeometry(path, 200, 0.016, 8),
        new ShaderMaterial({
          uniforms: {
            uTime: uniforms.uTime,
            uPhase: { value: phase },
            uColor: { value: new Color(...color) },
          },
          side: DoubleSide,
          vertexShader: surfaceVertex,
          fragmentShader: toneMapChunk + dataLineFragment,
        }),
      ),
    );
  }
  return group;
}
