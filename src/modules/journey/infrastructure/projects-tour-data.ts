import type { NarrationId } from "@/modules/guide";
import type { ProjectStop } from "@/modules/projects";
import type { SectionTour } from "../domain/section-tour";

export const projectsTourData: SectionTour<ProjectStop, NarrationId> = {
  sectionId: "projetos",
  title: "Projetos",
  nextSection: "tecnologias",
  stops: [
    {
      id: "overview",
      label: "Projetos",
      narration: "projects-on-the-planet",
      pauseAfterNarration: 2.5,
    },
    {
      id: "order-pipeline",
      label: "Pipeline de pedidos",
      narration: "order-pipeline",
      pauseAfterNarration: 8,
    },
    {
      id: "kubernetes-lab",
      label: "Laboratório de Kubernetes",
      narration: "kubernetes-lab",
      pauseAfterNarration: 8,
    },
    {
      id: "spring-microservices",
      label: "Microsserviços com Spring Cloud",
      narration: "spring-cloud-microservices",
      pauseAfterNarration: 8,
    },
    {
      id: "safewallet",
      label: "SafeWallet Core",
      narration: "safewallet-core",
      pauseAfterNarration: 8,
    },
    { id: "cityshield", label: "CityShield", narration: "cityshield", pauseAfterNarration: 8 },
    {
      id: "other-projects",
      label: "Índice de projetos",
      narration: "other-projects",
      pauseAfterNarration: 24,
    },
  ],
  pacing: {
    arrival: { flight: 6.4, panel: 4.8, narration: 4.4 },
    betweenStops: { flight: 5.4, panel: 2.8, narration: 2.7 },
  },
};
