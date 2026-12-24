import { clamp } from "@/shared/math/interpolation";
import { DEFAULT_SOUND_LEVELS, type SoundChannel, type SoundLevels } from "./sound-levels";

const STORAGE_KEY = "portfolio-sound";

export interface SoundPreferences {
  isEnabled: boolean;
  levels: SoundLevels;
}

const defaultPreferences: SoundPreferences = { isEnabled: true, levels: DEFAULT_SOUND_LEVELS };

/** Lê o que a pessoa escolheu na última visita. Um valor inválido volta ao padrão. */
export function readSoundPreferences(): SoundPreferences {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null");
    if (!saved) return defaultPreferences;
    const levels = { ...DEFAULT_SOUND_LEVELS };
    for (const channel of Object.keys(levels) as SoundChannel[]) {
      const level = saved.levels?.[channel];
      if (Number.isFinite(level)) levels[channel] = clamp(level);
    }
    return { isEnabled: saved.isEnabled !== false, levels };
  } catch {
    return defaultPreferences;
  }
}

/** Com o armazenamento bloqueado, a escolha vale só para esta visita. */
export function saveSoundPreferences(preferences: SoundPreferences): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences));
  } catch {
    /* nada a fazer */
  }
}
