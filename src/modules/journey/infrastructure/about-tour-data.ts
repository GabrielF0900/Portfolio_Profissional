import type { AboutStop } from "@/modules/about";
import type { NarrationId } from "@/modules/guide";
import type { SectionTour } from "../domain/section-tour";

export const aboutTourData: SectionTour<AboutStop, NarrationId> = {
  sectionId: "sobre",
  title: "Sobre",
  stops: [
    { id: "arrival", label: "Chegada", narration: "salvador-arrival" },
    { id: "portrait", label: "Sobre mim", narration: "about-gabriel" },
    { id: "cloud-first", label: "Visão Cloud-First", narration: "cloud-vision" },
    { id: "attention-to-detail", label: "Atenção a detalhe", narration: "attention-to-detail" },
    { id: "agile-culture", label: "Cultura ágil", narration: "agile-culture" },
    { id: "goal", label: "Objetivo e currículo", narration: "career-goal" },
  ],
};
