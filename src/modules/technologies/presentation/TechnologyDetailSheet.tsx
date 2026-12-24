"use client";

import { useLastValue } from "@/shared/state/use-last-value";
import { DetailSheet, type DetailSheetControls } from "@/shared/ui/DetailSheet";
import { PillButton } from "@/shared/ui/PillButton";
import { getTechnologyDetailId } from "../technology-details";
import { listTechnologyUsages } from "../technology-queries";

interface TechnologyDetailSheetProps extends Omit<DetailSheetControls, "isOpen"> {
  /** Tecnologia em leitura, ou null com o painel fechado. */
  openDetailId: string | null;
  onOpen: (id: string) => void;
  onOpenProject: (slug: string) => void;
}

const usages = listTechnologyUsages();

/** Projetos do portfólio em que uma tecnologia aparece. */
export function TechnologyDetailSheet(props: TechnologyDetailSheetProps) {
  const { openDetailId, onOpen, onOpenProject, ...controls } = props;
  const openIndex = usages.findIndex(
    ({ technology }) => getTechnologyDetailId(technology.id) === openDetailId,
  );
  const usage = useLastValue(usages[openIndex] ?? null);
  if (!usage) return null;
  const { technology, areaName, projects } = usage;
  const next = usages[(openIndex + 1) % usages.length];

  return (
    <DetailSheet
      {...controls}
      isOpen={openIndex >= 0}
      layout="text"
      title={technology.name}
      subtitle={technology.role}
      dateLabel={areaName}
    >
      <p>
        {projects.length === 1
          ? "Aparece neste projeto do portfólio:"
          : `Aparece em ${projects.length} projetos do portfólio. Escolha um para abrir:`}
      </p>
      <ul
        className={
          projects.length > 6
            ? "grid grid-cols-2 gap-x-6 narrow:grid-cols-1"
            : "grid grid-cols-1"
        }
      >
        {projects.map(({ slug, shortTitle }) => (
          <li key={slug}>
            <button
              type="button"
              className="group relative min-h-11 w-full py-1 pl-[26px] text-left font-semibold text-[#e6eeff] transition-colors before:absolute before:left-0.5 before:top-1/2 before:size-2 before:-translate-y-1/2 before:rounded-full before:bg-amber before:shadow-[0_0_14px_#ff9a4d] hover:text-amber"
              onClick={() => onOpenProject(slug)}
            >
              <span className="underline decoration-mist/50 underline-offset-4">{shortTitle}</span>
            </button>
          </li>
        ))}
      </ul>
      <div className="pt-2">
        <PillButton
          variant="secondary"
          onClick={() => onOpen(getTechnologyDetailId(next.technology.id))}
        >
          Próxima tecnologia
        </PillButton>
      </div>
    </DetailSheet>
  );
}
