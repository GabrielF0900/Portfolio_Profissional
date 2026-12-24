import type { ExperienceStop } from "@/modules/experience";
import type { NarrationId } from "@/modules/guide";
import type { SectionTour } from "../domain/section-tour";

export const experienceTourData: SectionTour<ExperienceStop, NarrationId> = {
  sectionId: "experiencia",
  title: "Experiência",
  stops: [
    {
      id: "overview",
      label: "Experiência profissional",
      narration: "experience-routes",
      pauseAfterNarration: 2,
    },
    {
      id: "neukox",
      label: "Neukox",
      narration: "neukox-team",
      /* tempo para abrir os projetos antes de seguir viagem */
      pauseAfterNarration: 9,
    },
    {
      id: "deployment",
      label: "Do código ao deploy",
      narration: "automated-deploy",
      pauseAfterNarration: 4,
    },
    {
      id: "leadership",
      label: "Liderança na prática",
      narration: "team-leadership",
      pauseAfterNarration: 4,
    },
    {
      id: "rumo",
      label: "Plataforma Rumo",
      narration: "rumo-platform",
      pauseAfterNarration: 6,
    },
  ],
  nextSection: "certificacoes",
  pacing: {
    arrival: { flight: 6.4, panel: 4.6, narration: 4.2 },
    betweenStops: { flight: 5.2, panel: 2.7, narration: 2.6 },
  },
};
