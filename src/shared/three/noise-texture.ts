/**
 * Textura de ruído que se repete sem emenda. Substitui o ruído calculado por pixel:
 * dá mais detalhe com menos trabalho para a placa de vídeo.
 *
 * Canais: r e g são manchas suaves, b são tufos arredondados (nuvens) e a é um grão fino.
 */
import {
  DataTexture,
  LinearFilter,
  LinearMipmapLinearFilter,
  RepeatWrapping,
  RGBAFormat,
  type WebGLRenderer,
} from "three";
import { createParkMillerRandom } from "../math/seeded-random";
import { smootherStep } from "../math/interpolation";

type NoiseFunction = (x: number, y: number) => number;

interface NoiseChannel {
  createNoise: (period: number, seed: number) => NoiseFunction;
  firstPeriod: number;
  octaves: number;
}

const OCTAVE_FALLOFF = 0.52;

function createPerlinNoise(period: number, seed: number): NoiseFunction {
  const random = createParkMillerRandom(seed);
  const gradientX: number[] = [];
  const gradientY: number[] = [];
  for (let i = 0; i < period * period; i++) {
    const angle = random() * 6.2832;
    gradientX.push(Math.cos(angle));
    gradientY.push(Math.sin(angle));
  }

  return (x, y) => {
    const scaledX = x * period;
    const scaledY = y * period;
    const cellX = Math.floor(scaledX);
    const cellY = Math.floor(scaledY);
    const offsetX = scaledX - cellX;
    const offsetY = scaledY - cellY;
    const row = (cellY % period) * period;
    const nextRow = ((cellY + 1) % period) * period;
    const column = cellX % period;
    const nextColumn = (cellX + 1) % period;

    const contribution = (index: number, dx: number, dy: number) =>
      gradientX[index] * dx + gradientY[index] * dy;
    const topLeft = contribution(row + column, offsetX, offsetY);
    const topRight = contribution(row + nextColumn, offsetX - 1, offsetY);
    const bottomLeft = contribution(nextRow + column, offsetX, offsetY - 1);
    const bottomRight = contribution(nextRow + nextColumn, offsetX - 1, offsetY - 1);

    const blendX = smootherStep(offsetX);
    const blendY = smootherStep(offsetY);
    const top = topLeft + (topRight - topLeft) * blendX;
    const bottom = bottomLeft + (bottomRight - bottomLeft) * blendX;
    return (top + (bottom - top) * blendY) * 1.45;
  };
}

/** Tufos: quanto mais perto do centro de uma célula, mais claro. */
function createPuffNoise(period: number, seed: number): NoiseFunction {
  const random = createParkMillerRandom(seed);
  const centersX: number[] = [];
  const centersY: number[] = [];
  for (let i = 0; i < period * period; i++) {
    centersX.push(random());
    centersY.push(random());
  }

  return (x, y) => {
    const scaledX = x * period;
    const scaledY = y * period;
    const cellX = Math.floor(scaledX);
    const cellY = Math.floor(scaledY);
    let nearest = Infinity;
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        const index =
          ((cellY + dy + period) % period) * period + ((cellX + dx + period) % period);
        const distanceX = cellX + dx + centersX[index] - scaledX;
        const distanceY = cellY + dy + centersY[index] - scaledY;
        nearest = Math.min(nearest, distanceX * distanceX + distanceY * distanceY);
      }
    }
    return Math.max(0, 1 - nearest * 1.15);
  };
}

const CHANNELS: readonly NoiseChannel[] = [
  { createNoise: createPerlinNoise, firstPeriod: 4, octaves: 6 },
  { createNoise: createPerlinNoise, firstPeriod: 4, octaves: 6 },
  { createNoise: createPuffNoise, firstPeriod: 6, octaves: 5 },
  { createNoise: createPerlinNoise, firstPeriod: 24, octaves: 3 },
];

function createOctaves(channel: NoiseChannel, channelIndex: number, size: number) {
  const octaves: NoiseFunction[] = [];
  let period = channel.firstPeriod;
  for (let i = 0; i < channel.octaves && period < size / 2; i++, period *= 2) {
    octaves.push(channel.createNoise(period, 11 + channelIndex * 101 + i * 977));
  }
  return octaves;
}

function fillChannel(
  pixels: Uint8Array,
  channelIndex: number,
  octaves: NoiseFunction[],
  size: number,
): void {
  const values = new Float32Array(size * size);
  let lowest = Infinity;
  let highest = -Infinity;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let sum = 0;
      let amplitude = 0.5;
      for (const octave of octaves) {
        sum += amplitude * octave(x / size, y / size);
        amplitude *= OCTAVE_FALLOFF;
      }
      values[y * size + x] = sum;
      lowest = Math.min(lowest, sum);
      highest = Math.max(highest, sum);
    }
  }

  for (let i = 0; i < values.length; i++) {
    pixels[i * 4 + channelIndex] = (255 * (values[i] - lowest)) / (highest - lowest);
  }
}

export async function createNoiseTexture(
  renderer: WebGLRenderer,
  size: number,
  onChannelReady: () => Promise<void>,
): Promise<DataTexture> {
  const pixels = new Uint8Array(size * size * 4);
  for (const [index, channel] of CHANNELS.entries()) {
    fillChannel(pixels, index, createOctaves(channel, index, size), size);
    await onChannelReady();
  }

  const texture = new DataTexture(pixels, size, size, RGBAFormat);
  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;
  texture.generateMipmaps = true;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.magFilter = LinearFilter;
  texture.needsUpdate = true;
  renderer.initTexture(texture);
  return texture;
}
