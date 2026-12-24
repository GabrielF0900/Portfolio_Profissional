import type { Texture, WebGLRenderer } from "three";
import type { OrbitalSectionOptions } from "@/shared/three/orbital-section/OrbitalSection";
import { loadTexture } from "@/shared/three/texture-loader";
import { listAllCertifications, listOtherCertificates } from "../../certification-queries";
import { CertificationConstellation } from "./CertificationConstellation";

interface Badge {
  slug: string;
  image: Texture;
}

/** Carrega a imagem da credencial de um satélite. */
async function loadBadge(renderer: WebGLRenderer, slug: string): Promise<Badge> {
  const certification = listAllCertifications().find((candidate) => candidate.slug === slug);
  if (!certification?.image) throw new Error(`Certificação sem imagem: ${slug}`);
  return { slug, image: await loadTexture(renderer, certification.image.src) };
}

/** Carrega os selos e monta os cinco satélites. */
export async function loadCertificationConstellation(
  renderer: WebGLRenderer,
  options: OrbitalSectionOptions,
): Promise<CertificationConstellation> {
  const [solutionsArchitect, cloudPractitioner, graduate, certificate, developer, professional] =
    await Promise.all(
      [
        "aws-solutions-architect-associate",
        "aws-cloud-practitioner",
        "aws-restart-graduate",
        "aws-restart-ia-no-code",
        "aws-developer-associate",
        "aws-solutions-architect-professional",
      ].map((slug) => loadBadge(renderer, slug)),
    );

  return new CertificationConstellation({
    ...options,
    solutionsArchitect: {
      badge: solutionsArchitect,
      title: "Solutions Architect",
      detail: "Associate, SAA-C03",
    },
    cloudPractitioner: {
      badge: cloudPractitioner,
      title: "Cloud Practitioner",
      detail: "Foundational, CLF-C02",
    },
    restart: { graduate, certificate },
    inProgress: [
      { badge: developer, title: "Developer", detail: "Associate, em estudo" },
      { badge: professional, title: "Solutions Architect", detail: "Professional, em estudo" },
    ],
    otherCertificates: listOtherCertificates().map(({ slug, title, shortTitle, issuer }) => ({
      slug,
      title: shortTitle ?? title,
      issuer,
    })),
  });
}
