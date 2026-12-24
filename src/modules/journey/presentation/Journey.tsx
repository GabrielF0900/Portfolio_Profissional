"use client";

import { useEffect, type ReactNode } from "react";
import { aboutStops, AboutStopPanels, profile } from "@/modules/about";
import { Captions, NameOrigin, TourChoice, type CaptionPlacement } from "@/modules/guide";
import { LoadingScreen, WelcomePanel } from "@/modules/opening";
import { useStore } from "@/shared/state/use-store";
import type { JourneyPhase } from "../application/journey-state";
import type { JourneySection, SectionId } from "../domain/journey-section";
import { aboutTourData } from "../infrastructure/about-tour-data";
import { ExplorePanel } from "./ExplorePanel";
import { JourneyHeader } from "./JourneyHeader";
import { SceneLabelLayer } from "./SceneLabelLayer";
import { SectionMenu } from "./SectionMenu";
import { SectionNavigation } from "./SectionNavigation";
import { TextVersionFrame } from "./TextVersionFrame";
import { useJourneyScene } from "./use-journey-scene";

const NEXT_KEYS = ["ArrowDown", "ArrowRight", "PageDown"];
const PREVIOUS_KEYS = ["ArrowUp", "ArrowLeft", "PageUp"];

function getCaptionPlacement(phase: JourneyPhase): CaptionPlacement {
  if (phase === "introduction") return "beside-nimba";
  return phase === "about" ? "section" : "center";
}

/** Viagem 3D por cima da versão em texto, que chega pronta do servidor. */
export function Journey({ children }: { children: ReactNode }) {
  const { canvasRef, labelsRef, sceneRef, journey, captions } = useJourneyScene();
  const state = useStore(journey, (current) => current);
  const canRepeat = useStore(captions, (current) => current.canRepeat);
  const { panel, phase, stopIndex, isMenuOpen, textVersionSection } = state;
  const visibleStop =
    panel === "section-stop" && stopIndex !== null ? aboutStops[stopIndex] : null;

  const setMenuOpen = (isOpen: boolean) => {
    sceneRef.current?.playTap();
    journey.setState({ isMenuOpen: isOpen });
  };
  const openTextVersion = (section: SectionId) =>
    journey.setState({ textVersionSection: section, isMenuOpen: false });
  const startTour = () => {
    sceneRef.current?.playTap();
    sceneRef.current?.director.startGuidedTour();
  };
  const explore = () => {
    sceneRef.current?.playTap();
    sceneRef.current?.director.exploreFreely();
  };
  const selectSection = (section: JourneySection) => {
    if (!section.hasScene) {
      openTextVersion(section.id);
      return;
    }
    setMenuOpen(false);
    if (section.id === "inicio") sceneRef.current?.director.restart();
    else startTour();
  };

  useEffect(() => {
    const handleKeyDown = ({ key }: KeyboardEvent) => {
      const { phase: currentPhase, isMenuOpen: isOpen, textVersionSection: section } =
        journey.getState();
      if (section) return;
      if (key === "Escape") journey.setState({ isMenuOpen: false });
      if (isOpen) return;
      const director = sceneRef.current?.director;
      const hasNoFocus = document.activeElement === document.body;
      if (currentPhase === "loading" && key === "Enter" && hasNoFocus) director?.depart();
      if (currentPhase === "welcome" && ["ArrowDown", "PageDown"].includes(key)) {
        director?.meetNimba();
      }
      if (NEXT_KEYS.includes(key)) director?.aboutVisit.step(1);
      if (PREVIOUS_KEYS.includes(key)) director?.aboutVisit.step(-1);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [journey, sceneRef]);

  return (
    <>
      <TextVersionFrame
        section={textVersionSection}
        notice={state.loadingError}
        onReturn={() => journey.setState({ textVersionSection: null })}
      >
        {children}
      </TextVersionFrame>
      <div className={`journey fixed inset-0 z-20 touch-none bg-black ${textVersionSection ? "hidden" : ""}`}>
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="absolute inset-0 size-full"
        />
        <SceneLabelLayer ref={labelsRef} />
        <JourneyHeader
          isVisible={state.isHeaderVisible}
          isNimbaEnabled={state.isNimbaEnabled}
          isSoundEnabled={state.isSoundEnabled}
          isMenuOpen={isMenuOpen}
          canRepeat={canRepeat}
          onToggleNimba={() => sceneRef.current?.director.toggleNimba()}
          onRepeat={() => sceneRef.current?.director.repeatNarration()}
          onToggleSound={() => sceneRef.current?.director.toggleSound()}
          onToggleMenu={() => setMenuOpen(!isMenuOpen)}
        />
        <LoadingScreen
          isVisible={panel === "loading"}
          isReady={state.isReady}
          percentage={state.loadingPercentage}
          onStart={() => sceneRef.current?.director.depart()}
          onOpenTextVersion={() => openTextVersion("inicio")}
        />
        <WelcomePanel
          isVisible={panel === "welcome"}
          headline={profile.headline}
          positioning={profile.positioning}
          onStartVisit={() => {
            sceneRef.current?.playTap();
            sceneRef.current?.director.meetNimba();
          }}
        />
        <button
          type="button"
          className={`fixed right-[clamp(24px,2.6vw,48px)] top-[92px] min-h-11 rounded-full px-3.5 text-[15px] font-semibold text-haze transition-[opacity,visibility,color,background-color] duration-500 hover:bg-[#78a0ff]/15 hover:text-white narrow:right-3 narrow:top-[62px] ${state.canSkipIntroduction ? "visible opacity-100" : "invisible opacity-0"}`}
          onClick={() => sceneRef.current?.director.skipIntroduction()}
        >
          Pular apresentação
        </button>
        <NameOrigin step={state.nameOriginStep} />
        <TourChoice
          isVisible={panel === "tour-choice"}
          onStartTour={startTour}
          onExplore={explore}
        />
        <ExplorePanel
          isVisible={panel === "exploring"}
          moonPhaseIndex={state.moonPhaseIndex}
          onChooseMoonPhase={(index) => sceneRef.current?.director.chooseMoonPhase(index)}
          onEruption={() => sceneRef.current?.director.triggerSolarEruption()}
          onStartTour={startTour}
        />
        <AboutStopPanels
          visibleStop={visibleStop}
          onReturnToPlanet={explore}
          onReadNextSection={() => openTextVersion("experiencia")}
        />
        <SectionNavigation
          tour={aboutTourData}
          stopIndex={stopIndex}
          onStep={(direction) => sceneRef.current?.director.aboutVisit.step(direction)}
          onSelectStop={(index) => sceneRef.current?.director.aboutVisit.goTo(index)}
        />
        <Captions captions={captions} placement={getCaptionPlacement(phase)} />
        <SectionMenu
          isOpen={isMenuOpen}
          onSelect={selectSection}
          onOpenTextVersion={openTextVersion}
        />
      </div>
    </>
  );
}
