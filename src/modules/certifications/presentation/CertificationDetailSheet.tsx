"use client";

import Image from "next/image";
import { useLastValue } from "@/shared/state/use-last-value";
import {
  DetailSheet,
  type DetailSheetControls,
  type DetailSheetLayout,
} from "@/shared/ui/DetailSheet";
import { DownloadLink } from "@/shared/ui/DownloadLink";
import { HighlightedList } from "@/shared/ui/HighlightedList";
import { PillButton } from "@/shared/ui/PillButton";
import { PillLink } from "@/shared/ui/PillLink";
import { listAllCertifications } from "../certification-queries";
import type { Certification, CertificationImage } from "../domain/certification";

interface CertificationDetailSheetProps extends Omit<DetailSheetControls, "isOpen"> {
  /** Certificado em leitura, ou null com tudo fechado. */
  openDetailId: string | null;
  onOpen: (id: string) => void;
}

type ImageKind = CertificationImage["kind"];

const certifications = listAllCertifications();
const layouts: Readonly<Record<ImageKind, DetailSheetLayout>> = {
  badge: "badge",
  certificate: "screenshot",
  brand: "brand",
};
const imageClassNames: Readonly<Record<ImageKind, string>> = {
  badge:
    "h-auto w-[min(300px,100%)] [clip-path:polygon(50%_0,94%_25%,94%_75%,50%_100%,6%_75%,6%_25%)] narrow:w-[170px]",
  certificate: "h-auto w-full",
  brand: "h-auto w-full narrow:h-[130px] narrow:object-contain",
};
const imageSizes: Readonly<Record<ImageKind, { width: number; height: number }>> = {
  badge: { width: 480, height: 480 },
  certificate: { width: 1046, height: 736 },
  brand: { width: 512, height: 384 },
};

function CertificationFigure({ kind, src, alt }: CertificationImage) {
  const image = (
    <Image
      key={src}
      src={src}
      alt={alt}
      {...imageSizes[kind]}
      sizes="(max-aspect-ratio: 9/10) 100vw, 560px"
      className={imageClassNames[kind]}
    />
  );
  /* a sombra fica fora do recorte do selo */
  return kind === "badge" ? (
    <div className="grid place-items-center drop-shadow-[0_20px_40px_rgb(0_4_30/0.6)]">{image}</div>
  ) : (
    image
  );
}

function getCredentialAction(url: string): string {
  if (url.includes("credly.com")) return "Verificar no Credly";
  return url.includes("/verify") ? "Verificar certificação" : "Abrir certificado";
}

function CredentialLink({ certification }: { certification: Certification }) {
  const { slug, credentialUrl, documentUrl } = certification;
  if (documentUrl) {
    return (
      <DownloadLink
        href={documentUrl}
        fileName={`${slug}.pdf`}
        analyticsEvent="download_certificado"
      >
        Baixar certificado
      </DownloadLink>
    );
  }
  if (!credentialUrl) return null;
  return (
    <PillLink href={credentialUrl} destination={`certificado_${slug}`}>
      {getCredentialAction(credentialUrl)}
    </PillLink>
  );
}

/** Detalhes de uma certificação ou certificado, por cima da cena 3D. */
export function CertificationDetailSheet(props: CertificationDetailSheetProps) {
  const { openDetailId, onOpen, ...controls } = props;
  const openIndex = certifications.findIndex(({ slug }) => slug === openDetailId);
  const isOpen = openIndex >= 0;
  const certification = useLastValue(isOpen ? certifications[openIndex] : null);
  if (!certification) return null;
  const { title, level, issuer, dateLabel, summary, keyPoints, image } = certification;
  const nextCertification = certifications[(openIndex + 1) % certifications.length];

  return (
    <DetailSheet
      {...controls}
      isOpen={isOpen}
      layout={image ? layouts[image.kind] : "text"}
      title={title}
      subtitle={level ?? issuer}
      dateLabel={dateLabel}
      figure={image && <CertificationFigure {...image} />}
    >
      {summary && <p>{summary}</p>}
      {keyPoints.length > 0 && <HighlightedList items={keyPoints} />}
      <div className="flex flex-wrap gap-3 pt-2">
        <CredentialLink certification={certification} />
        <PillButton variant="secondary" onClick={() => onOpen(nextCertification.slug)}>
          Próximo certificado
        </PillButton>
      </div>
    </DetailSheet>
  );
}
