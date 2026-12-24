import type { NarrationId } from "@/modules/guide";
import type { TechnologyStop } from "@/modules/technologies";
import type { SectionTour } from "../domain/section-tour";

export const technologiesTourData: SectionTour<TechnologyStop, NarrationId> = {
  sectionId: "tecnologias",
  title: "Tecnologias e Skills",
  nextSection: "contato",
  stops: [
    {
      id: "datacenter",
      label: "Datacenter",
      narration: "server-corridor",
      pauseAfterNarration: 2.5,
    },
    {
      id: "backend-java",
      label: "Backend Java",
      narration: "backend-java",
      pauseAfterNarration: 6,
    },
    {
      id: "distributed-systems",
      label: "Sistemas distribuídos",
      narration: "distributed-systems",
      pauseAfterNarration: 6,
    },
    {
      id: "cloud-infrastructure",
      label: "Cloud e infraestrutura",
      narration: "cloud-infrastructure",
      pauseAfterNarration: 6,
    },
    { id: "tools", label: "Ferramentas", narration: "daily-tools", pauseAfterNarration: 6 },
    {
      id: "frontend",
      label: "Frontend e stack complementar",
      narration: "complementary-stack",
      pauseAfterNarration: 6,
    },
    { id: "skills", label: "Skills", narration: "way-of-working", pauseAfterNarration: 9 },
  ],
  pacing: {
    arrival: { flight: 7, panel: 4.6, narration: 4 },
    betweenStops: { flight: 5, panel: 2.8, narration: 2.7 },
  },
};
