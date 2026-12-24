import { Group, Mesh, PlaneGeometry, ShaderMaterial, type IUniform } from "three";
import type { StationContext } from "@/shared/three/station/station-context";
import cityGroundFragment from "../shaders/city-ground.frag.glsl";
import { duskChunks } from "../shaders/dusk-chunks";
import groundVertex from "../shaders/ground.vert.glsl";
import siteGroundFragment from "../shaders/site-ground.frag.glsl";

interface Ground {
  width: number;
  depth: number;
  y: number;
  z: number;
  fragmentShader: string;
}

/** Dois chãos separados: a conta de cada um fica curta e a placa de vídeo prepara mais rápido. */
const grounds: readonly Ground[] = [
  { width: 2400, depth: 2400, y: -0.45, z: -200, fragmentShader: cityGroundFragment },
  { width: 120, depth: 128, y: -0.05, z: 2, fragmentShader: siteGroundFragment },
];

/**
 * Ruas da cidade e terreno do datacenter.
 * `pulseRadius` é o raio, em metros, da onda de luz que sai do prédio pelas ruas.
 */
export function createCityGround(
  { uniforms }: StationContext,
  pulseRadius: IUniform<number>,
): Group {
  const group = new Group();
  for (const { width, depth, y, z, fragmentShader } of grounds) {
    group.add(
      new Mesh(
        new PlaneGeometry(width, depth).rotateX(-Math.PI / 2).translate(0, y, z),
        new ShaderMaterial({
          uniforms: { ...uniforms, uPulseRadius: pulseRadius },
          vertexShader: groundVertex,
          fragmentShader: duskChunks + fragmentShader,
        }),
      ),
    );
  }
  return group;
}
