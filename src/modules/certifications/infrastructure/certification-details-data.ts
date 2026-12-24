import type { SceneDetail } from "@/shared/ui/scene-detail";
import { certificationsData } from "./certifications-data";

export const certificationDetailsData: readonly SceneDetail[] = certificationsData.map(
  ({ slug, title, isMain }) => ({
    id: slug,
    label: `${title}: ver certificado`,
    hasButtonInText: !isMain,
  }),
);
