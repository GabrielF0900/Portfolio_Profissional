import type { WebGLRenderer } from "three";
import type { OrbitalSectionOptions } from "@/shared/three/orbital-section/OrbitalSection";
import { loadTexture } from "@/shared/three/texture-loader";
import { ContactOrbit } from "./ContactOrbit";

const RESUME_PAGE_URL = "/images/resume/resume-page-1.webp";

export async function loadContactOrbit(
  renderer: WebGLRenderer,
  options: OrbitalSectionOptions,
): Promise<ContactOrbit> {
  return new ContactOrbit({
    ...options,
    resumePage: await loadTexture(renderer, RESUME_PAGE_URL),
  });
}
