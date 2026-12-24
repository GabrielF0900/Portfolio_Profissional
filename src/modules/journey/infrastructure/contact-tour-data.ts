import type { ContactStop } from "@/modules/contact";
import type { NarrationId } from "@/modules/guide";
import type { SectionTour } from "../domain/section-tour";

export const contactTourData: SectionTour<ContactStop, NarrationId> = {
  sectionId: "contato",
  title: "Contato",
  stops: [
    {
      id: "connected-planet",
      label: "Planeta conectado",
      narration: "connected-planet",
      pauseAfterNarration: 4,
    },
    {
      id: "contact-paths",
      label: "Caminhos de contato",
      narration: "contact-paths",
      pauseAfterNarration: 14,
    },
    {
      id: "farewell",
      label: "Despedida",
      narration: "farewell",
      pauseAfterNarration: 0,
      /* o texto espera o Sol nascer e o nome começar a se formar */
      pacing: { flight: 6, panel: 6.4, narration: 4.6 },
    },
  ],
  pacing: {
    arrival: { flight: 6.4, panel: 5, narration: 4.6 },
    betweenStops: { flight: 6, panel: 2.9, narration: 2.8 },
  },
};
