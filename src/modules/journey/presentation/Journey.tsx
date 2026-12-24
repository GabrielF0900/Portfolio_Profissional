"use client";

import { useEffect, type MouseEvent, type ReactNode } from "react";
import { aboutStops, AboutStopPanels, profile } from "@/modules/about";
import {
  CertificationDetailSheet,
  certificationDetails,
  certificationStops,
  CertificationStopPanels,
} from "@/modules/certifications";
import {
  ExperienceDetailSheets,
  experienceDetails,
  experienceStops,
  ExperienceStopPanels,
} from "@/modules/experience";
import { Captions, NameOrigin, TourChoice, type CaptionPlacement } from "@/modules/guide";
import { LoadingScreen, WelcomePanel } from "@/modules/opening";
import {
  projectDetails,
  ProjectDetailSheets,
  projectStops,
  ProjectStopPanels,
} from "@/modules/projects";
import { useLastValue } from "@/shared/state/use-last-value";
import { useStore } from "@/shared/state/use-store";
import { InertArea } from "@/shared/ui/InertArea";
import type { JourneyPhase } from "../application/journey-state";
import type { JourneySection, SectionId } from "../domain/journey-section";
import type { SectionTour } from "../domain/section-tour";
import { aboutTourData } from "../infrastructure/about-tour-data";
import { certificationsTourData } from "../infrastructure/certifications-tour-data";
import { experienceTourData } from "../infrastructure/experience-tour-data";
import { projectsTourData } from "../infrastructure/projects-tour-data";
import { DetailHotspotLayer } from "./DetailHotspotLayer";
import { ExplorePanel } from "./ExplorePanel";
import { JourneyHeader } from "./JourneyHeader";
import { SceneLabelLayer } from "./SceneLabelLayer";
import { SectionMenu } from "./SectionMenu";
import { SectionNavigation } from "./SectionNavigation";
import { TextVersionFrame } from "./TextVersionFrame";
import { useJourneyScene } from "./use-journey-scene";

const NEXT_KEYS = ["ArrowDown", "ArrowRight", "PageDown"];
const PREVIOUS_KEYS = ["ArrowUp", "ArrowLeft", "PageUp"];

const SCREEN_CENTER = { x: 50, y: 50 };
const tours: Partial<Record<JourneyPhase, SectionTour>> = {
  about: aboutTourData,
  experience: experienceTourData,
  certifications: certificationsTourData,
  projects: projectsTourData,
};
const sceneDetails = [...experienceDetails, ...certificationDetails, ...projectDetails];

function getCaptionPlacement(phase: JourneyPhase, isDetailOpen: boolean): CaptionPlacement {
  if (isDetailOpen) return "detail";
  if (phase === "introduction") return "beside-nimba";
  return tours[phase] ? "section" : "center";
}

/** Centro do elemento clicado, em porcentagem da tela. */
function getCenterOnScreen(element: HTMLElement): { x: number; y: number } {
  const { left, top, width, height } = element.getBoundingClientRect();
  return {
    x: ((left + width / 2) / window.innerWidth) * 100,
    y: ((top + height / 2) / window.innerHeight) * 100,
  };
}

/** Viagem 3D por cima da versão em texto, que chega pronta do servidor. */
export function Journey({ children }: { children: ReactNode }) {
  const { surfaceRef, canvasRef, labelsRef, hotspotsRef, sceneRef, journey, captions } =
    useJourneyScene();
  const state = useStore(journey, (current) => current);
  const canRepeat = useStore(captions, (current) => current.canRepeat);
  const { panel, phase, stopIndex, isMenuOpen, openDetail, textVersionSection } = state;
  const tour = useLastValue(tours[phase] ?? null) ?? aboutTourData;
  const detailOrigin = useLastValue(openDetail)?.origin ?? SCREEN_CENTER;
  const visibleStopIndex = panel === "section-stop" ? stopIndex : null;
  const getVisibleStop = <StopId,>(ownerPhase: JourneyPhase, stops: readonly StopId[]) =>
    phase === ownerPhase && visibleStopIndex !== null ? stops[visibleStopIndex] : null;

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
    const director = sceneRef.current?.director;
    if (section.id === "inicio") director?.restart();
    else if (section.id === "experiencia") director?.startOrbitalSection("experience");
    else if (section.id === "certificacoes") director?.startOrbitalSection("certifications");
    else if (section.id === "projetos") director?.startOrbitalSection("projects");
    else startTour();
  };
  const openDetailFrom = (id: string, { currentTarget }: MouseEvent<HTMLElement>) =>
    sceneRef.current?.director.openDetail({ id, origin: getCenterOnScreen(currentTarget) });

  /** O mesmo projeto pode aparecer em duas seções: só a que está em cena abre o painel. */
  const getDetailControls = (ownerPhase: JourneyPhase) => ({
    openDetailId: phase === ownerPhase ? (openDetail?.id ?? null) : null,
    origin: detailOrigin,
    onOpen: (id: string) => sceneRef.current?.director.openDetail({ id, origin: detailOrigin }),
    onClose: () => sceneRef.current?.director.closeDetail(),
    onRepeatNarration:
      state.isNimbaEnabled && canRepeat
        ? () => sceneRef.current?.director.repeatNarration()
        : undefined,
  });

  useEffect(() => {
    const handleKeyDown = ({ key }: KeyboardEvent) => {
      const { phase: currentPhase, isMenuOpen: isOpen, ...current } = journey.getState();
      if (current.textVersionSection) return;
      if (current.openDetail) {
        if (key === "Escape") sceneRef.current?.director.closeDetail();
        return;
      }
      if (key === "Escape") journey.setState({ isMenuOpen: false });
      if (isOpen) return;
      const director = sceneRef.current?.director;
      const hasNoFocus = document.activeElement === document.body;
      if (currentPhase === "loading" && key === "Enter" && hasNoFocus) director?.depart();
      if (currentPhase === "welcome" && ["ArrowDown", "PageDown"].includes(key)) {
        director?.meetNimba();
      }
      if (NEXT_KEYS.includes(key)) director?.currentVisit?.step(1);
      if (PREVIOUS_KEYS.includes(key)) director?.currentVisit?.step(-1);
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
      <div
        ref={surfaceRef}
        className={`journey fixed inset-0 z-20 touch-none bg-black ${textVersionSection ? "hidden" : ""}`}
      >
        <InertArea isInert={openDetail !== null}>
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="absolute inset-0 size-full"
          />
          <SceneLabelLayer ref={labelsRef} />
          <DetailHotspotLayer
            details={sceneDetails}
            buttonsRef={hotspotsRef}
            onFocusDetail={(id) => sceneRef.current?.focusDetail(id)}
            onOpenDetail={openDetailFrom}
          />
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
            visibleStop={getVisibleStop("about", aboutStops)}
            onReturnToPlanet={explore}
          />
          <ExperienceStopPanels
            visibleStop={getVisibleStop("experience", experienceStops)}
            onOpenDetail={openDetailFrom}
            onReturnToPlanet={explore}
          />
          <CertificationStopPanels
            visibleStop={getVisibleStop("certifications", certificationStops)}
            onFocusDetail={(id) => sceneRef.current?.focusDetail(id)}
            onOpenDetail={openDetailFrom}
            onReturnToPlanet={explore}
          />
          <ProjectStopPanels
            visibleStop={getVisibleStop("projects", projectStops)}
            displayedProject={state.displayedDetail}
            onFocusDetail={(id) => sceneRef.current?.focusDetail(id)}
            onOpenDetail={openDetailFrom}
            onReturnToPlanet={explore}
            onReadNextSection={() => openTextVersion("tecnologias")}
          />
          <SectionNavigation
            tour={tour}
            stopIndex={stopIndex}
            onStep={(direction) => sceneRef.current?.director.currentVisit?.step(direction)}
            onSelectStop={(index) => sceneRef.current?.director.currentVisit?.goTo(index)}
          />
          <SectionMenu
            isOpen={isMenuOpen}
            onSelect={selectSection}
            onOpenTextVersion={openTextVersion}
          />
        </InertArea>
        <ExperienceDetailSheets {...getDetailControls("experience")} />
        <CertificationDetailSheet {...getDetailControls("certifications")} />
        <ProjectDetailSheets {...getDetailControls("projects")} />
        <Captions
          captions={captions}
          placement={getCaptionPlacement(phase, openDetail !== null)}
        />
      </div>
    </>
  );
}
