"use client";

import { useEffect, type MouseEvent, type ReactNode } from "react";
import { aboutStops, AboutStopPanels, profile } from "@/modules/about";
import {
  CertificationDetailSheet,
  certificationDetails,
  certificationStops,
  CertificationStopPanels,
} from "@/modules/certifications";
import { contactDetails, contactStops, ContactStopPanels } from "@/modules/contact";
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
import {
  technologyDetails,
  TechnologyDetailSheet,
  technologyStops,
  TechnologyStopPanels,
} from "@/modules/technologies";
import { useLastValue } from "@/shared/state/use-last-value";
import { useStore } from "@/shared/state/use-store";
import { InertArea } from "@/shared/ui/InertArea";
import { getSectionInView, type JourneyPhase, type OpenDetail } from "../application/journey-state";
import type { JourneySection, SectionId } from "../domain/journey-section";
import type { SectionTour } from "../domain/section-tour";
import { aboutTourData } from "../infrastructure/about-tour-data";
import { certificationsTourData } from "../infrastructure/certifications-tour-data";
import { contactTourData } from "../infrastructure/contact-tour-data";
import { experienceTourData } from "../infrastructure/experience-tour-data";
import { projectsTourData } from "../infrastructure/projects-tour-data";
import { technologiesTourData } from "../infrastructure/technologies-tour-data";
import { DetailHotspotLayer } from "./DetailHotspotLayer";
import { ExplorePanel } from "./ExplorePanel";
import { JourneyHeader } from "./JourneyHeader";
import { SceneLabelLayer } from "./SceneLabelLayer";
import { SectionMenu } from "./SectionMenu";
import { SectionNavigation } from "./SectionNavigation";
import { SectionRail } from "./SectionRail";
import { SkipButton } from "./SkipButton";
import { TextVersionFrame } from "./TextVersionFrame";
import { useJourneyScene } from "./use-journey-scene";
import { useSoundPreferences } from "./use-sound-preferences";

const NEXT_KEYS = ["ArrowDown", "ArrowRight", "PageDown"];
const PREVIOUS_KEYS = ["ArrowUp", "ArrowLeft", "PageUp"];

const SCREEN_CENTER = { x: 50, y: 50 };
const tours: Partial<Record<JourneyPhase, SectionTour>> = {
  about: aboutTourData,
  experience: experienceTourData,
  certifications: certificationsTourData,
  projects: projectsTourData,
  technologies: technologiesTourData,
  contact: contactTourData,
};
const sceneDetails = [
  ...experienceDetails,
  ...certificationDetails,
  ...projectDetails,
  ...technologyDetails,
  ...contactDetails,
];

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
  useSoundPreferences(journey);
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
    setMenuOpen(false);
    const director = sceneRef.current?.director;
    if (section.id === "inicio") director?.restart();
    else if (section.id === "experiencia") director?.startOrbitalSection("experience");
    else if (section.id === "certificacoes") director?.startOrbitalSection("certifications");
    else if (section.id === "projetos") director?.startOrbitalSection("projects");
    else if (section.id === "tecnologias") director?.startTechnologies();
    else if (section.id === "contato") director?.startContact();
    else startTour();
  };
  const openDetailFrom = (id: string, { currentTarget }: MouseEvent<HTMLElement>) =>
    sceneRef.current?.director.openDetail({ id, origin: getCenterOnScreen(currentTarget) });

  const showDetail = (detail: Pick<OpenDetail, "id" | "openedFrom">) =>
    sceneRef.current?.director.openDetail({ ...detail, origin: detailOrigin });

  /** O mesmo projeto pode aparecer em duas seções: só a que está em cena abre o painel. */
  const getDetailControls = (ownerPhase: JourneyPhase) => ({
    openDetailId: phase === ownerPhase ? (openDetail?.id ?? null) : null,
    origin: detailOrigin,
    onOpen: (id: string) => showDetail({ id }),
    onClose: () => sceneRef.current?.director.closeDetail(),
    onRepeatNarration:
      state.isNimbaEnabled && canRepeat
        ? () => sceneRef.current?.director.repeatNarration()
        : undefined,
  });

  /** De um projeto aberto a partir de uma tecnologia, a pessoa pode voltar para ela. */
  const getReturnToTechnology = () => {
    const technology = technologyDetails.find(({ id }) => id === openDetail?.openedFrom);
    if (!technology) return undefined;
    return { label: technology.name, onReturn: () => showDetail({ id: technology.id }) };
  };

  useEffect(() => {
    const handleKeyDown = ({ key, target }: KeyboardEvent) => {
      /* nos controles de volume, as setas mudam o volume */
      if (target instanceof HTMLInputElement) return;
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
        role="main"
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
            onFollowLink={() => sceneRef.current?.playTap()}
          />
          <JourneyHeader
            isVisible={state.isHeaderVisible}
            isNimbaEnabled={state.isNimbaEnabled}
            isMenuOpen={isMenuOpen}
            canRepeat={canRepeat}
            onToggleNimba={() => sceneRef.current?.director.toggleNimba()}
            onRepeat={() => sceneRef.current?.director.repeatNarration()}
            sound={{
              isEnabled: state.isSoundEnabled,
              levels: state.soundLevels,
              onToggle: () => sceneRef.current?.director.toggleSound(),
              onChangeLevel: (channel, level) =>
                sceneRef.current?.director.setSoundLevel(channel, level),
              onFinishChange: () => sceneRef.current?.playTap(),
              onReset: () => sceneRef.current?.director.resetSoundLevels(),
            }}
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
          <SkipButton
            label="Pular apresentação"
            isVisible={state.canSkipIntroduction}
            onSkip={() => sceneRef.current?.director.skipIntroduction()}
          />
          <SkipButton
            label="Pular chegada"
            isVisible={state.canSkipArrival}
            onSkip={() => sceneRef.current?.director.skipArrival()}
          />
          <SkipButton
            label="Pular saída"
            isVisible={state.canSkipLaunch}
            onSkip={() => sceneRef.current?.director.skipLaunch()}
          />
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
            chosenPlanet={state.chosenPlanet}
            isFollowingStation={state.isFollowingStation}
            onChoosePlanet={(planet) => sceneRef.current?.director.choosePlanet(planet)}
            onToggleStationFlight={() => sceneRef.current?.director.toggleStationFlight()}
            isAtBlackHole={state.isAtBlackHole}
            onToggleBlackHoleVisit={() => sceneRef.current?.director.toggleBlackHoleVisit()}
            onLaunchStar={() => sceneRef.current?.director.launchStar()}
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
          />
          <TechnologyStopPanels
            visibleStop={getVisibleStop("technologies", technologyStops)}
            onReturnToPlanet={explore}
          />
          <ContactStopPanels
            visibleStop={getVisibleStop("contact", contactStops)}
            onFocusDetail={(id) => sceneRef.current?.focusDetail(id)}
            onFollowLink={() => sceneRef.current?.playTap()}
            onRestart={() => {
              sceneRef.current?.playTap();
              sceneRef.current?.director.restart();
            }}
            onReturnToPlanet={explore}
          />
          <SectionNavigation
            tour={tour}
            stopIndex={stopIndex}
            onStep={(direction) => sceneRef.current?.director.currentVisit?.step(direction)}
            onSelectStop={(index) => sceneRef.current?.director.currentVisit?.goTo(index)}
          />
          <SectionRail
            isVisible={state.isHeaderVisible && !isMenuOpen}
            currentSection={getSectionInView(phase)}
            onSelect={selectSection}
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
        <TechnologyDetailSheet
          {...getDetailControls("technologies")}
          onOpenProject={(id) => showDetail({ id, openedFrom: openDetail?.id })}
        />
        <ProjectDetailSheets
          {...getDetailControls("technologies")}
          onOpen={(id) => showDetail({ id, openedFrom: openDetail?.openedFrom })}
          returnTo={getReturnToTechnology()}
        />
        <Captions
          captions={captions}
          placement={getCaptionPlacement(phase, openDetail !== null)}
        />
      </div>
    </>
  );
}
