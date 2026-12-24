import type { SceneDetail } from "@/shared/ui/scene-detail";
import type { TechnologyId } from "./domain/technology";
import { listTechnologyUsages } from "./technology-queries";

/** O prefixo evita que uma tecnologia tenha o mesmo identificador de um projeto. */
export const getTechnologyDetailId = (id: TechnologyId) => `technology-${id}`;

interface TechnologyDetail extends SceneDetail {
  name: string;
}

/** Gavetas da cena que abrem os projetos de uma tecnologia. */
export const technologyDetails: readonly TechnologyDetail[] = listTechnologyUsages().map(
  ({ technology: { id, name } }) => ({
    id: getTechnologyDetailId(id),
    name,
    label: `${name}: ver os projetos`,
  }),
);
