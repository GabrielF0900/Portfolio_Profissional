/** Como tratar os graves e o processamento em cada tipo de aparelho. */
export interface SpeakerProfile {
  /** Abaixo desta frequência, em Hz, nada é enviado ao alto-falante. */
  lowestFrequency: number;
  latencyHint: AudioContextLatencyCategory;
  reverbSeconds: number;
  /** Multiplica a frequência do impacto da partida, para ele ser ouvido em vez de vibrar. */
  impactPitch: number;
}

const speakers: SpeakerProfile = {
  lowestFrequency: 34,
  latencyHint: "interactive",
  reverbSeconds: 5,
  impactPitch: 1,
};

/**
 * O alto-falante de um celular não reproduz graves: ele vibra e distorce o resto do som.
 * O processador também engasga com uma reverberação longa e um buffer curto.
 */
const phoneSpeakers: SpeakerProfile = {
  lowestFrequency: 170,
  latencyHint: "playback",
  reverbSeconds: 2.2,
  impactPitch: 2.6,
};

export function detectSpeakerProfile(): SpeakerProfile {
  const isHandheld = window.matchMedia("(hover: none) and (pointer: coarse)").matches;
  return isHandheld ? phoneSpeakers : speakers;
}
