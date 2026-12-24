import { useEffect } from "react";
import { readSoundPreferences, saveSoundPreferences } from "@/shared/audio/sound-preferences";
import type { Store } from "@/shared/state/create-store";
import type { JourneyState } from "../application/journey-state";

/** O volume escolhido em uma visita continua valendo na próxima. */
export function useSoundPreferences(journey: Store<JourneyState>): void {
  useEffect(() => {
    const { isEnabled, levels } = readSoundPreferences();
    journey.setState({ isSoundEnabled: isEnabled, soundLevels: levels });
    let saved = journey.getState();
    return journey.subscribe(() => {
      const { isSoundEnabled, soundLevels } = journey.getState();
      if (isSoundEnabled === saved.isSoundEnabled && soundLevels === saved.soundLevels) return;
      saved = journey.getState();
      saveSoundPreferences({ isEnabled: isSoundEnabled, levels: soundLevels });
    });
  }, [journey]);
}
