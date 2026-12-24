import { DoubleSide, Mesh, ShaderMaterial, Vector2, type BufferGeometry } from "three";
import { createGeometry } from "@/shared/three/create-geometry";
import { LIGHTHOUSE_POSITION, PORTRAIT_POSITION, VIEWPOINT } from "../salvador-layout";
import type { SalvadorUniforms } from "../salvador-uniforms";
import { lightingChunks } from "../shaders/lighting-chunks";
import seaFragment from "./shaders/sea.frag.glsl";
import seaVertex from "./shaders/sea.vert.glsl";
import wavesChunk from "./shaders/waves.chunk.glsl";

const MESH_WAVES = 5;
const FIRST_RING_RADIUS = 0.5;
const RADIUS_GROWTH = 3200;

/** Anéis em volta da câmera: malha fina perto e larga no horizonte. */
function createSeaGeometry(rings: number, sectors: number): BufferGeometry {
  const positions: number[] = [];
  const indices: number[] = [];

  for (let ring = 0; ring <= rings; ring++) {
    const radius = ring ? FIRST_RING_RADIUS * Math.pow(RADIUS_GROWTH, ring / rings) : 0;
    for (let sector = 0; sector <= sectors; sector++) {
      const angle = (sector / sectors) * 2 * Math.PI;
      positions.push(Math.cos(angle) * radius, 0, Math.sin(angle) * radius + VIEWPOINT.z);
      if (sector === sectors || ring === rings) continue;
      const vertex = ring * (sectors + 1) + sector;
      const nextRing = vertex + sectors + 1;
      indices.push(vertex, vertex + 1, nextRing, vertex + 1, nextRing + 1, nextRing);
    }
  }
  const geometry = createGeometry({ position: [positions, 3] });
  geometry.setIndex(indices);
  return geometry;
}

/** O mar em frente ao Farol da Barra, com reflexos, espuma e a esteira do saveiro. */
export function createSea(uniforms: SalvadorUniforms, isCompact: boolean): Mesh {
  const shadingWaves = isCompact ? 5 : 6;
  const sea = new Mesh(
    isCompact ? createSeaGeometry(80, 100) : createSeaGeometry(110, 140),
    new ShaderMaterial({
      uniforms: {
        ...uniforms,
        uPortraitPosition: { value: new Vector2(PORTRAIT_POSITION.x, PORTRAIT_POSITION.z) },
        uLighthousePosition: { value: new Vector2(LIGHTHOUSE_POSITION.x, LIGHTHOUSE_POSITION.z) },
      },
      side: DoubleSide,
      vertexShader: `#define WAVE_COUNT ${MESH_WAVES}\nuniform float uTime;\n${wavesChunk}${seaVertex}`,
      fragmentShader: `#define WAVE_COUNT ${shadingWaves}\n${lightingChunks}${wavesChunk}${seaFragment}`,
    }),
  );
  sea.frustumCulled = false;
  return sea;
}
