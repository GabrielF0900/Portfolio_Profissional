import type { SceneDetail } from "@/shared/ui/scene-detail";
import { featuredStopsData } from "./project-stops-data";

/** Arquiteturas da cena que abrem os detalhes do projeto. */
export const projectDetailsData: readonly SceneDetail[] = featuredStopsData.map(
  ({ projectSlug, title }) => ({
    id: projectSlug,
    label: `${title}: ver detalhes do projeto`,
    hasButtonInText: true,
  }),
);
