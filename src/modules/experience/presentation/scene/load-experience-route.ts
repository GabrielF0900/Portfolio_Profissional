import type { WebGLRenderer } from "three";
import { loadTexture } from "@/shared/three/texture-loader";
import { recommendationLetterData } from "../../infrastructure/recommendation-letter-data";
import { ExperienceRoute, type ExperienceRouteOptions } from "./ExperienceRoute";

/** Carrega a página da carta e monta a rota de luz com as estações. */
export async function loadExperienceRoute(
  renderer: WebGLRenderer,
  options: Omit<ExperienceRouteOptions, "letterPage">,
): Promise<ExperienceRoute> {
  const letterPage = await loadTexture(renderer, recommendationLetterData.firstPage.src);
  return new ExperienceRoute({ ...options, letterPage });
}
