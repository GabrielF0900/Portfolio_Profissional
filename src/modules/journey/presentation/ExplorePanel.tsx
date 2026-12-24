import { useState, type ReactNode } from "react";
import { MoonPhaseIcon, moonPhases, PlanetIcon, planets, type PlanetId } from "@/modules/space";
import { PillButton } from "@/shared/ui/PillButton";
import { RevealPanel } from "@/shared/ui/RevealPanel";

interface ExplorePanelProps {
  isVisible: boolean;
  moonPhaseIndex: number;
  chosenPlanet: PlanetId | null;
  isFollowingStation: boolean;
  onChooseMoonPhase: (index: number) => void;
  /** Sem planeta, a Lua volta ao lugar. */
  onChoosePlanet: (planet: PlanetId | null) => void;
  onToggleStationFlight: () => void;
  isAtBlackHole: boolean;
  onToggleBlackHoleVisit: () => void;
  onLaunchStar: () => void;
  onEruption: () => void;
  onStartTour: () => void;
}

/** O planeta que aparece primeiro, por causa dos anéis. */
const FIRST_PLANET: PlanetId = "saturn";

function SkyTab(props: { isSelected: boolean; onSelect: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={props.isSelected}
      className="min-h-11 rounded-full px-3 text-[15px] font-semibold text-haze text-shadow-dark transition-colors hover:text-white aria-pressed:text-amber"
      onClick={props.onSelect}
    >
      {props.children}
    </button>
  );
}

function SkyChoice(props: {
  label: string;
  isChosen: boolean;
  onChoose: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={props.label}
      aria-pressed={props.isChosen}
      title={props.label}
      className="grid size-11 place-items-center rounded-full transition-colors hover:bg-[#78a0ff]/20 aria-pressed:bg-amber/25 aria-pressed:ring-[1.5px] aria-pressed:ring-inset aria-pressed:ring-amber narrow:w-[38px]"
      onClick={props.onChoose}
    >
      {props.children}
    </button>
  );
}

const actionClassName = "narrow:min-w-0 narrow:flex-1 narrow:!min-h-11 narrow:!px-2 narrow:text-sm";

/** Exploração livre: Lua, planetas, erupção solar, Estação Espacial e buraco negro. */
export function ExplorePanel(props: ExplorePanelProps) {
  const { isVisible, moonPhaseIndex, chosenPlanet, isFollowingStation, isAtBlackHole } = props;
  const isNearPlanet = !isFollowingStation && !isAtBlackHole;
  const [showsPlanets, setShowsPlanets] = useState(false);
  const isPlanetTab = showsPlanets && chosenPlanet !== null;
  const showMoon = () => {
    setShowsPlanets(false);
    props.onChoosePlanet(null);
  };
  const showPlanets = () => {
    setShowsPlanets(true);
    props.onChoosePlanet(FIRST_PLANET);
  };

  return (
    <RevealPanel
      isVisible={isVisible}
      className="pointer-events-none inset-x-0 bottom-[104px] text-center short:bottom-[84px] narrow:bottom-[140px] [&_button]:pointer-events-auto"
    >
      {isNearPlanet && (
        <>
          <p className="text-shadow-dark short:sr-only narrow:sr-only">Arraste para girar o planeta.</p>
          <div role="group" aria-label="O que ver de perto" className="-my-1 mx-auto flex w-max justify-center rounded-full short:mb-0 short:bg-ink/65">
            <SkyTab isSelected={!isPlanetTab} onSelect={showMoon}>
              Fases da Lua
            </SkyTab>
            <SkyTab isSelected={isPlanetTab} onSelect={showPlanets}>
              Planetas
            </SkyTab>
          </div>
          <div
            role="group"
            aria-label={isPlanetTab ? "Planetas" : "Fases da Lua"}
            className="mx-auto mb-4 flex w-max gap-0.5 rounded-full border border-mist/25 bg-ink/60 px-2 py-1 narrow:gap-0 narrow:px-1"
          >
            {isPlanetTab
              ? planets.map((planet) => (
                  <SkyChoice
                    key={planet.id}
                    label={planet.name}
                    isChosen={planet.id === chosenPlanet}
                    onChoose={() => props.onChoosePlanet(planet.id)}
                  >
                    <PlanetIcon planet={planet} />
                  </SkyChoice>
                ))
              : moonPhases.map(({ name }, index) => (
                  <SkyChoice
                    key={name}
                    label={name}
                    isChosen={index === moonPhaseIndex}
                    onChoose={() => props.onChooseMoonPhase(index)}
                  >
                    <MoonPhaseIcon phaseIndex={index} />
                  </SkyChoice>
                ))}
          </div>
        </>
      )}
      <div className="flex justify-center gap-3 narrow:mx-auto narrow:grid narrow:grid-cols-2 narrow:gap-2 narrow:px-3.5">
        {isFollowingStation && (
          <PillButton variant="primary" className={actionClassName} onClick={props.onToggleStationFlight}>
            Voltar ao planeta
          </PillButton>
        )}
        {isAtBlackHole && (
          <>
            <PillButton
              variant="primary"
              className={actionClassName}
              onClick={props.onToggleBlackHoleVisit}
            >
              Voltar à Terra
            </PillButton>
            <PillButton variant="secondary" className={actionClassName} onClick={props.onLaunchStar}>
              Lançar uma estrela
            </PillButton>
          </>
        )}
        {isNearPlanet && (
          <>
            <PillButton
              variant="secondary"
              className={actionClassName}
              onClick={props.onToggleStationFlight}
            >
              Voar com a ISS
            </PillButton>
            <PillButton
              variant="secondary"
              className={actionClassName}
              onClick={props.onToggleBlackHoleVisit}
            >
              Ir ao buraco negro
            </PillButton>
            <PillButton
              variant="secondary"
              className={`motion-reduce:hidden ${actionClassName}`}
              onClick={props.onEruption}
            >
              Ver erupção solar
            </PillButton>
          </>
        )}
        {!isAtBlackHole && (
          <PillButton variant="secondary" className={actionClassName} onClick={props.onStartTour}>
            Fazer a visita guiada
          </PillButton>
        )}
      </div>
    </RevealPanel>
  );
}
