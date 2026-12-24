import type { FrameContext } from "@/shared/three/frame-context";
import type {
  OrbitalSection,
  OrbitalSectionView,
} from "@/shared/three/orbital-section/OrbitalSection";
import type { SectionCameraView } from "@/shared/three/section-camera-view";
import type { DetailTarget } from "@/shared/three/station/OrbitalStation";
import { orbitalPhases, type JourneyPhase, type OrbitalPhase } from "../../application/journey-state";
import type { OrbitalStage } from "../../application/ports";

/** Seções em volta do planeta, na ordem da viagem. A cena de cada uma chega depois de carregada. */
export class OrbitalSections {
  private readonly sections = new Map<OrbitalPhase, OrbitalSection>();

  add(phase: OrbitalPhase, section: OrbitalSection): void {
    this.sections.set(phase, section);
  }

  /** Cenário que a condução da viagem comanda, mesmo antes de a cena carregar. */
  createStage<StopId extends string>(phase: OrbitalPhase): OrbitalStage<StopId> {
    return {
      enter: (stop, seconds) => this.sections.get(phase)?.enter(stop, seconds),
      showStop: (stop, seconds) => this.sections.get(phase)?.showStop(stop, seconds),
      depart: (seconds) => this.sections.get(phase)?.depart(seconds),
      handOver: () => this.sections.get(phase)?.handOver(),
    };
  }

  update(frame: FrameContext, view: OrbitalSectionView): void {
    const { ordered } = this;
    ordered.forEach((section) => section.update(frame, view));
    ordered.forEach((section, index) => {
      const isCovered = ordered
        .slice(index + 1)
        .some(({ cameraView }) => cameraView.presence === 1);
      if (isCovered) section.releaseIfCovered();
    });
  }

  /** As câmeras em cena. Cada uma se mistura por cima das anteriores. */
  get cameraViews(): readonly SectionCameraView[] {
    return this.ordered.map(({ cameraView }) => cameraView).filter(({ presence }) => presence > 0);
  }

  /** Detalhe que uma das seções mostra por conta própria. */
  get displayedDetail(): string | null {
    return this.ordered.find(({ displayedDetail }) => displayedDetail)?.displayedDetail ?? null;
  }

  get detailTargets(): readonly DetailTarget[] {
    return this.ordered.flatMap(({ detailTargets }) => detailTargets);
  }

  /** Maior presença entre as seções, de 0 a 1. */
  get presence(): number {
    return Math.max(0, ...this.cameraViews.map(({ presence }) => presence));
  }

  /** A seção está inteira na tela, depois que a câmera chegou à visão geral. */
  isShowingOverview(phase: JourneyPhase): boolean {
    const section = this.sections.get(phase as OrbitalPhase);
    return Boolean(section?.isAtOverview && section.cameraView.presence > 0.9);
  }

  private get ordered(): readonly OrbitalSection[] {
    return orbitalPhases.flatMap((phase) => this.sections.get(phase) ?? []);
  }
}
