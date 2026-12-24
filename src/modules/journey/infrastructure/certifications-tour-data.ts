import type { CertificationStop } from "@/modules/certifications";
import type { NarrationId } from "@/modules/guide";
import type { SectionTour } from "../domain/section-tour";

export const certificationsTourData: SectionTour<CertificationStop, NarrationId> = {
  sectionId: "certificacoes",
  title: "Certificações",
  nextSection: "projetos",
  stops: [
    {
      id: "overview",
      label: "Certificações",
      narration: "certifications-in-orbit",
      pauseAfterNarration: 2.5,
    },
    {
      id: "solutions-architect",
      label: "Solutions Architect",
      narration: "solutions-architect-associate",
      pauseAfterNarration: 5,
    },
    {
      id: "cloud-practitioner",
      label: "Cloud Practitioner",
      narration: "cloud-practitioner",
      pauseAfterNarration: 5,
    },
    {
      id: "restart",
      label: "AWS re/Start",
      narration: "aws-restart-program",
      pauseAfterNarration: 5,
    },
    {
      id: "in-progress",
      label: "Próximas certificações",
      narration: "certifications-in-progress",
      pauseAfterNarration: 5,
    },
    {
      id: "other-certificates",
      label: "Demais certificados",
      narration: "other-certificates",
      pauseAfterNarration: 6,
    },
  ],
  pacing: {
    arrival: { flight: 6.4, panel: 4.8, narration: 4.4 },
    betweenStops: { flight: 5.4, panel: 2.8, narration: 2.7 },
  },
};
