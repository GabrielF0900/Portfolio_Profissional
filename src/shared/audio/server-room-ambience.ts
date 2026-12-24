import { createWindBuffer } from "./noise-buffers";

/** Zumbido grave da energia e os seus harmônicos. */
const HUM_VOICES = [
  { frequency: 98, volume: 0.03 },
  { frequency: 196.6, volume: 0.012 },
  { frequency: 294, volume: 0.006 },
] as const;

/** Sala de servidores: ar dos ventiladores e um zumbido, bem baixos. */
export function connectServerRoomAmbience(context: AudioContext, output: AudioNode): void {
  const fans = new AudioBufferSourceNode(context, {
    buffer: createWindBuffer(context, 6),
    loop: true,
  });
  fans
    .connect(new BiquadFilterNode(context, { type: "lowpass", frequency: 420 }))
    .connect(new GainNode(context, { gain: 0.55 }))
    .connect(output);
  fans.start();

  for (const { frequency, volume } of HUM_VOICES) {
    const hum = new OscillatorNode(context, { frequency });
    hum.connect(new GainNode(context, { gain: volume })).connect(output);
    hum.start();
  }
}
