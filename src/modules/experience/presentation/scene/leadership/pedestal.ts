import {
  BoxGeometry,
  CylinderGeometry,
  Group,
  TorusGeometry,
  type IUniform,
  type ShaderMaterial,
} from "three";
import type { ColoredPart, Rgb } from "@/shared/three/merge-colored-geometries";
import { createLightDust } from "@/shared/three/station/light-dust";
import { createLightPlane } from "@/shared/three/station/light-plane";
import { createMetalMesh } from "@/shared/three/station/metal";
import { placed, rotated } from "@/shared/three/station/part-geometry";
import { stationColors } from "@/shared/three/station/station-colors";
import type { StationContext } from "@/shared/three/station/station-context";
import pedestalBeam from "./shaders/pedestal-beam.chunk.glsl";
import pedestalRings from "./shaders/pedestal-rings.chunk.glsl";
import risingDust from "./shaders/rising-dust.chunk.glsl";

const { mediumSteel, darkSteel, windowLight, cyanLight } = stationColors;

function createPedestalParts(): ColoredPart[] {
  const rim = rotated(new TorusGeometry(0.215, 0.008, 8, 64), Math.PI / 2);
  const lights = Array.from({ length: 18 }, (_, i): ColoredPart => {
    const angle = (i * Math.PI) / 9;
    const light = new BoxGeometry(0.012, 0.012, 0.012);
    return {
      geometry: placed(light, Math.cos(angle) * 0.243, -0.3, Math.sin(angle) * 0.243),
      color: i % 3 ? [0.5, 0.9, 1.4] : windowLight,
    };
  });
  return [
    { geometry: placed(new CylinderGeometry(0.21, 0.25, 0.05, 56), 0, -0.3, 0), color: mediumSteel },
    { geometry: placed(rim, 0, -0.272, 0), color: cyanLight },
    {
      geometry: placed(new CylinderGeometry(0.262, 0.262, 0.012, 56), 0, -0.322, 0),
      color: darkSteel,
    },
    ...lights,
  ];
}

/** Base iluminada, com a luz que sobe em volta da conquista. */
export function createPedestal(
  context: StationContext,
  metal: ShaderMaterial,
  { color, opacity }: { color: Rgb; opacity: IUniform<number> },
): Group {
  const beam = createLightPlane(context, {
    shape: pedestalBeam,
    color,
    size: [0.6, 0.72],
    opacity,
    renderOrder: 3.3,
  });
  beam.position.set(0, 0.06, -0.1);
  const rings = createLightPlane(context, {
    shape: pedestalRings,
    color,
    size: [0.5, 0.5],
    opacity,
    renderOrder: 4,
  });
  rings.position.y = -0.27;
  rings.rotation.x = -Math.PI / 2;
  const dust = createLightDust(context, {
    motion: risingDust,
    count: context.isCompact ? 14 : 34,
    color,
    size: 7,
    opacity,
  });
  return new Group().add(createMetalMesh(createPedestalParts(), metal), beam, rings, dust);
}
