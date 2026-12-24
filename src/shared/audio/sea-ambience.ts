const CROSSFADE_SECONDS = 5;
const TRIMMED_SECONDS = 0.1;

/** A mesma gravação em duas camadas: uma perto e outra longe, mais lenta e grave. */
const LAYERS = [
  { playbackRate: 0.84, volume: 0.75, cutoff: 5200, startOffset: 0 },
  { playbackRate: 0.66, volume: 0.85, cutoff: 1500, startOffset: 0.43 },
] as const;

/** Emenda o fim da gravação no começo, para ela se repetir sem corte. */
function createSeamlessLoop(context: BaseAudioContext, recording: AudioBuffer): AudioBuffer {
  const { sampleRate, numberOfChannels } = recording;
  const fadeLength = Math.floor(CROSSFADE_SECONDS * sampleRate);
  const start = Math.floor(TRIMMED_SECONDS * sampleRate);
  const length = recording.length - fadeLength - start * 2;
  const loop = context.createBuffer(numberOfChannels, length, sampleRate);

  for (let channel = 0; channel < numberOfChannels; channel++) {
    const source = recording.getChannelData(channel);
    const target = loop.getChannelData(channel);
    target.set(source.subarray(start, start + length));
    for (let i = 0; i < fadeLength; i++) {
      const angle = ((i / fadeLength) * Math.PI) / 2;
      target[i] =
        source[start + i] * Math.sin(angle) + source[start + length + i] * Math.cos(angle);
    }
  }
  return loop;
}

/** Ondas do mar, em repetição contínua. */
export function connectSeaAmbience(
  context: AudioContext,
  output: AudioNode,
  recording: AudioBuffer,
): void {
  const buffer = createSeamlessLoop(context, recording);
  for (const { playbackRate, volume, cutoff, startOffset } of LAYERS) {
    const layer = new AudioBufferSourceNode(context, { buffer, loop: true, playbackRate });
    layer
      .connect(new BiquadFilterNode(context, { type: "lowpass", frequency: cutoff, Q: 0.3 }))
      .connect(new GainNode(context, { gain: volume }))
      .connect(output);
    layer.start(0, buffer.duration * startOffset);
  }
}
