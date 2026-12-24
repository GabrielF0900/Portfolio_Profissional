import type { WebGLRenderer } from "three";
import { loadTexture } from "@/shared/three/texture-loader";
import { SalvadorScene, type SalvadorSceneOptions } from "./SalvadorScene";

/** Recorte da mesma foto da versão em texto, sem o fundo. */
const PORTRAIT_URL = "/images/profile/gabriel-falcao-cutout.webp";
const RESUME_PAGE_URLS = {
  front: "/images/resume/resume-page-1.webp",
  back: "/images/resume/resume-page-2.webp",
};

/** Carrega a foto e as páginas do currículo e monta a cena de Salvador. */
export async function loadSalvadorScene(
  renderer: WebGLRenderer,
  options: Omit<SalvadorSceneOptions, "photo" | "resumePages">,
): Promise<SalvadorScene> {
  const [photo, front, back] = await Promise.all([
    loadTexture(renderer, PORTRAIT_URL),
    loadTexture(renderer, RESUME_PAGE_URLS.front),
    loadTexture(renderer, RESUME_PAGE_URLS.back),
  ]);
  return new SalvadorScene({
    ...options,
    photo: { image: photo.image as HTMLImageElement, texture: photo },
    resumePages: { front, back },
  });
}
