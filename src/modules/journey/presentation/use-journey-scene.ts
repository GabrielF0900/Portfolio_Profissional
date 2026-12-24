import { useEffect, useRef, useState } from "react";
import { initialCaptionState, type CaptionState } from "@/modules/guide";
import { createStore } from "@/shared/state/create-store";
import { initialJourneyState, type JourneyState } from "../application/journey-state";
import type { JourneyScene } from "./scene/JourneyScene";
import type { SceneLabelElements } from "./scene/SceneLabels";

/** Cria a cena 3D uma vez. O Three.js só é baixado aqui, depois que a página já apareceu. */
export function useJourneyScene() {
  const surfaceRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const labelsRef = useRef<SceneLabelElements>(null);
  const hotspotsRef = useRef<Map<string, HTMLElement>>(new Map());
  const sceneRef = useRef<JourneyScene | null>(null);
  const [journey] = useState(() => createStore<JourneyState>(initialJourneyState));
  const [captions] = useState(() => createStore<CaptionState>(initialCaptionState));

  useEffect(() => {
    let isActive = true;

    const showTextVersion = (error: unknown) => {
      console.error(error);
      if (!isActive) return;
      journey.setState({
        textVersionSection: "inicio",
        loadingError: "Este navegador não abriu a cena 3D. Aqui está o portfólio completo em texto.",
      });
    };

    const createScene = async () => {
      const { JourneyScene } = await import("./scene/JourneyScene");
      const canvas = canvasRef.current;
      const labels = labelsRef.current;
      const surface = surfaceRef.current;
      if (!isActive || !canvas || !labels || !surface) return;
      const styles = getComputedStyle(canvas);
      const fonts = {
        code: styles.getPropertyValue("--font-code"),
        text: styles.getPropertyValue("--font-text"),
        display: styles.getPropertyValue("--font-display"),
      };
      const scene = new JourneyScene({
        canvas,
        surface,
        labels,
        hotspots: hotspotsRef.current,
        journey,
        captions,
        fonts,
      });
      sceneRef.current = scene;
      await scene.load();
    };

    createScene().catch(showTextVersion);
    return () => {
      isActive = false;
      sceneRef.current?.dispose();
      sceneRef.current = null;
    };
  }, [journey, captions]);

  return { surfaceRef, canvasRef, labelsRef, hotspotsRef, sceneRef, journey, captions };
}
