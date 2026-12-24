/** O que a pessoa pode regular em separado. */
export type SoundChannel = "general" | "voice" | "ambience" | "effects";

/** Volume de cada canal, de 0 a 1, como aparece no controle. */
export type SoundLevels = Readonly<Record<SoundChannel, number>>;

/** A voz fica à frente. O fundo e os efeitos começam discretos. */
export const DEFAULT_SOUND_LEVELS: SoundLevels = {
  general: 0.8,
  voice: 1,
  ambience: 0.55,
  effects: 0.45,
};

/** O ouvido percebe o volume em curva: sem ela, metade do controle ainda soaria alto. */
export function toGain(level: number): number {
  return level ** 1.6;
}
