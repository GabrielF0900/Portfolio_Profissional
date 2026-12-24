const WAVE_COUNT = 5;

/** Altura do mar em um ponto. É a mesma soma de ondas do shader, para os barcos balançarem com elas. */
export function getWaveHeight(x: number, z: number, time: number, seaHeight: number): number {
  let frequency = 0.26;
  let amplitude = 0.3;
  let angle = 0.7;
  let height = 0;

  for (let i = 0; i < WAVE_COUNT; i++) {
    const directionX = Math.sin(angle);
    const directionZ = Math.cos(angle);
    const phase =
      (directionX * x + directionZ * z) * frequency + time * Math.sqrt(frequency * 5.2);
    const crest = Math.exp(Math.sin(phase) - 1);
    const drag = crest * Math.cos(phase) * amplitude * -0.55;
    height += amplitude * (crest - 0.466);
    x += directionX * drag;
    z += directionZ * drag;
    angle += 2.17;
    frequency *= 1.42;
    amplitude *= 0.7;
  }
  return height * seaHeight;
}
