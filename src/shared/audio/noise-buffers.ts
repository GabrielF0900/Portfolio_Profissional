/** Gravações sintéticas: nenhum arquivo de áudio é baixado para o fundo e os efeitos. */
function fillChannels(buffer: AudioBuffer, createSampler: () => (index: number) => number): AudioBuffer {
  for (let channel = 0; channel < buffer.numberOfChannels; channel++) {
    const samples = buffer.getChannelData(channel);
    const nextSample = createSampler();
    for (let i = 0; i < samples.length; i++) samples[i] = nextSample(i);
  }
  return buffer;
}

const whiteNoise = () => Math.random() * 2 - 1;

export function createWhiteNoiseBuffer(context: BaseAudioContext, seconds: number): AudioBuffer {
  const buffer = context.createBuffer(2, context.sampleRate * seconds, context.sampleRate);
  return fillChannels(buffer, () => whiteNoise);
}

/** Ruído grave, com começo e fim suaves para repetir sem estalo. */
export function createWindBuffer(context: BaseAudioContext, seconds: number): AudioBuffer {
  const length = context.sampleRate * seconds;
  const fadeSamples = 20000;
  return fillChannels(context.createBuffer(1, length, context.sampleRate), () => {
    let level = 0;
    return (i) => {
      level = (level + 0.03 * whiteNoise()) / 1.03;
      return level * 2 * Math.min(1, i / fadeSamples, (length - i) / fadeSamples);
    };
  });
}

export function createRumbleBuffer(context: BaseAudioContext, seconds: number): AudioBuffer {
  const buffer = context.createBuffer(1, context.sampleRate * seconds, context.sampleRate);
  return fillChannels(buffer, () => {
    let level = 0;
    return () => (level = level * 0.985 + whiteNoise() * 0.12);
  });
}

/** Resposta de um espaço amplo, usada pela reverberação. */
export function createReverbBuffer(context: BaseAudioContext, seconds: number): AudioBuffer {
  const length = context.sampleRate * seconds;
  return fillChannels(context.createBuffer(2, length, context.sampleRate), () => {
    let level = 0;
    return (i) => {
      const progress = i / length;
      level += (whiteNoise() - level) * (0.75 - 0.6 * progress);
      return level * Math.pow(1 - progress, 2.6) * Math.min(1, i / 900);
    };
  });
}
