import type { AboutStop } from "@/modules/about";
import type { NarrationId } from "@/modules/guide";
import type { SectionTour } from "../domain/section-tour";

export const aboutTourData: SectionTour<AboutStop, NarrationId> = {
  sectionId: "sobre",
  title: "Sobre",
  stops: [
    {
      id: "arrival",
      label: "Chegada",
      narration: "salvador-arrival",
      pauseAfterNarration: 1.8,
    },
    {
      id: "portrait",
      label: "Sobre mim",
      narration: "about-gabriel",
      pauseAfterNarration: 1.8,
    },
    {
      id: "cloud-first",
      label: "Visão Cloud-First",
      narration: "cloud-vision",
      pauseAfterNarration: 1.8,
    },
    {
      id: "attention-to-detail",
      label: "Atenção a detalhe",
      narration: "attention-to-detail",
      pauseAfterNarration: 1.8,
    },
    {
      id: "agile-culture",
      label: "Cultura ágil",
      narration: "agile-culture",
      pauseAfterNarration: 1.8,
    },
    {
      id: "goal",
      label: "Objetivo e currículo",
      narration: "career-goal",
      /* tempo para baixar o currículo antes de seguir viagem */
      pauseAfterNarration: 9,
    },
  ],
  pacing: {
    arrival: { flight: 8.5, panel: 6.4, narration: 5 },
    betweenStops: { flight: 5.4, panel: 2.7, narration: 2.6 },
  },
  nextSection: "experiencia",
};
