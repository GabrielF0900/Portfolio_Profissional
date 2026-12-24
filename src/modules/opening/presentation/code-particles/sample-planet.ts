import type { RandomSource } from "@/shared/math/seeded-random";
import { toGlobePosition } from "@/shared/three/geographic-coordinates";

const MASK_WIDTH = 1024;
const MASK_HEIGHT = 512;
const LIGHTS_WIDTH = 2048;
const LIGHTS_HEIGHT = 1024;
const MINIMUM_CITY_LIGHT = 88;
const LAND_THRESHOLD = 120;
const PARTICLES_RADIUS = 1.0015;
const MAXIMUM_ATTEMPTS = 40;

/** Tipo de superfície, como o shader o lê. */
const SurfaceKind = { Ocean: -1, Land: 0, CityLight: 1 } as const;

export interface PlanetMaps {
  waterMask: HTMLImageElement;
  nightLights: HTMLImageElement;
}

function readPixels(image: HTMLImageElement, width: number, height: number): Uint8ClampedArray {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) throw new Error("O navegador não abriu o desenho em 2D.");
  context.drawImage(image, 0, 0, width, height);
  return context.getImageData(0, 0, width, height).data;
}

/** Pixels das cidades iluminadas. Os polos aparecem esticados no mapa, então pesam menos. */
function findCityLights(nightLights: HTMLImageElement, random: RandomSource): number[] {
  const pixels = readPixels(nightLights, LIGHTS_WIDTH, LIGHTS_HEIGHT);
  const cityLights: number[] = [];
  for (let i = 0; i < LIGHTS_WIDTH * LIGHTS_HEIGHT; i++) {
    const brightness = pixels[i * 4];
    if (brightness <= MINIMUM_CITY_LIGHT) continue;
    const row = Math.floor(i / LIGHTS_WIDTH);
    const areaWeight = Math.cos((0.5 - (row + 0.5) / LIGHTS_HEIGHT) * Math.PI);
    if (random() < areaWeight * (brightness / 255) * 1.3) cityLights.push(i);
  }
  return cityLights;
}

/** Distribui os pontos do planeta: 35% em cidades, 50% em terra e 15% no mar. */
export function samplePlanet(
  { waterMask, nightLights }: PlanetMaps,
  count: number,
  random: RandomSource,
): { positions: Float32Array; surfaceKinds: Float32Array } {
  const cityLights = findCityLights(nightLights, random);
  const mask = readPixels(waterMask, MASK_WIDTH, MASK_HEIGHT);
  const isLand = (u: number, v: number) => {
    const row = Math.floor(v * (MASK_HEIGHT - 1));
    const column = Math.floor(u * (MASK_WIDTH - 1));
    return mask[(row * MASK_WIDTH + column) * 4] < LAND_THRESHOLD;
  };

  const pickCity = () => {
    const pixel = cityLights[Math.floor(random() * cityLights.length)];
    const u = ((pixel % LIGHTS_WIDTH) + random()) / LIGHTS_WIDTH;
    return { u, v: (Math.floor(pixel / LIGHTS_WIDTH) + random()) / LIGHTS_HEIGHT };
  };
  const pickSurface = (mustBeLand: boolean) => {
    let point = { u: 0, v: 0 };
    for (let attempt = 0; attempt < MAXIMUM_ATTEMPTS; attempt++) {
      point = { u: random(), v: Math.acos(1 - 2 * random()) / Math.PI };
      if (isLand(point.u, point.v) === mustBeLand) break;
    }
    return point;
  };

  const positions = new Float32Array(count * 3);
  const surfaceKinds = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    const share = i % 20;
    const isCity = share < 7;
    const mustBeLand = share < 17;
    const { u, v } = isCity ? pickCity() : pickSurface(mustBeLand);
    const position = toGlobePosition(
      { latitude: 90 - v * 180, longitude: u * 360 - 180 },
      PARTICLES_RADIUS,
    );
    positions.set(position.toArray(), i * 3);
    if (isCity) surfaceKinds[i] = SurfaceKind.CityLight;
    else surfaceKinds[i] = mustBeLand ? SurfaceKind.Land : SurfaceKind.Ocean;
  }
  return { positions, surfaceKinds };
}
