import { createWindBuffer } from "./noise-buffers";

interface PadVoice {
  frequency: number;
  volume: number;
  pan: number;
}

/** Acorde aberto e lento: ré, lá, mi e fá sustenido. */
const PAD_VOICES: readonly PadVoice[] = [
  { frequency: 36.71, volume: 0.2, pan: 0 },
  { frequency: 73.42, volume: 0.13, pan: -0.3 },
  { frequency: 110, volume: 0.075, pan: 0.35 },
  { frequency: 164.81, volume: 0.045, pan: -0.55 },
  { frequency: 220, volume: 0.028, pan: 0.5 },
  { frequency: 369.99, volume: 0.016, pan: 0.1 },
];

function connectVoice(context: AudioContext, output: AudioNode, voice: PadVoice): void {
  const filter = new BiquadFilterNode(context, {
    type: "lowpass",
    frequency: Math.min(1400, voice.frequency * 3.4),
  });
  const volume = new GainNode(context, { gain: voice.volume });

  for (const detune of [-5, 4]) {
    const oscillator = new OscillatorNode(context, {
      type: voice.frequency < 80 ? "sine" : "sawtooth",
      frequency: voice.frequency,
      detune,
    });
    oscillator.connect(filter);
    oscillator.start();
  }

  /* respiração lenta do volume */
  const breathing = new OscillatorNode(context, { frequency: 0.028 + voice.frequency * 0.00021 });
  const breathingDepth = new GainNode(context, { gain: voice.volume * 0.55 });
  breathing.connect(breathingDepth).connect(volume.gain);
  breathing.start();

  filter
    .connect(volume)
    .connect(new StereoPannerNode(context, { pan: voice.pan }))
    .connect(output);
}

/** Som de fundo do espaço: acorde contínuo e vento distante. */
export function connectAmbientPad(context: AudioContext, output: AudioNode): void {
  PAD_VOICES.forEach((voice) => connectVoice(context, output, voice));

  const wind = new AudioBufferSourceNode(context, {
    buffer: createWindBuffer(context, 6),
    loop: true,
  });
  wind
    .connect(new BiquadFilterNode(context, { type: "bandpass", frequency: 520, Q: 0.6 }))
    .connect(new GainNode(context, { gain: 0.05 }))
    .connect(output);
  wind.start();
}
