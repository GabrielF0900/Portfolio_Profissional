import Image from "next/image";
import { DocumentSection } from "@/shared/ui/DocumentSection";
import { ExternalLink } from "@/shared/ui/ExternalLink";
import {
  listCertificationsInProgress,
  listMainCertifications,
  listOtherCertificates,
} from "../certification-queries";
import type { Certification } from "../domain/certification";

function MainCertification({ certification }: { certification: Certification }) {
  const { title, issuer, level, dateLabel, summary, image, credentialUrl, documentUrl } =
    certification;

  return (
    <li className="flex flex-col gap-5 border-t border-mist/20 py-8 sm:flex-row sm:gap-8">
      {image && (
        <Image
          src={image.src}
          alt={image.alt}
          width={132}
          height={132}
          className="h-[132px] w-[132px] shrink-0 object-contain"
        />
      )}
      <div>
        <h3 className="text-2xl font-light">{title}</h3>
        <p className="mt-1">{level ?? issuer}</p>
        <p className="text-apricot">{dateLabel}</p>
        <p className="mt-3 max-w-prose text-haze">{summary}</p>
        {credentialUrl && (
          <p className="mt-3">
            <ExternalLink href={credentialUrl} destination="credencial">
              Verificar no Credly
            </ExternalLink>
          </p>
        )}
        {documentUrl && (
          <p className="mt-3">
            <a className="text-link" href={documentUrl} download>
              Baixar certificado
            </a>
          </p>
        )}
      </div>
    </li>
  );
}

export function CertificationsSection() {
  return (
    <DocumentSection
      id="certificacoes"
      title="Certificações e credenciais"
      introduction="Credenciais que validam minha base em arquitetura cloud, backend e engenharia de software."
    >
      <ul>
        {listMainCertifications().map((certification) => (
          <MainCertification key={certification.slug} certification={certification} />
        ))}
      </ul>
      <h3 className="mt-12 text-2xl font-light">Em estudo</h3>
      <ul>
        {listCertificationsInProgress().map((certification) => (
          <MainCertification key={certification.slug} certification={certification} />
        ))}
      </ul>
      <h3 className="mt-12 text-2xl font-light">Demais certificados</h3>
      <ul className="mt-4 grid gap-x-10 md:grid-cols-2">
        {listOtherCertificates().map(({ slug, title, issuer, dateLabel, credentialUrl }) => (
          <li key={slug} className="border-t border-mist/20 py-4">
            {credentialUrl ? (
              <ExternalLink href={credentialUrl} destination="certificado">
                {title}
              </ExternalLink>
            ) : (
              title
            )}
            <p className="text-sm text-haze">
              {issuer}. {dateLabel}
            </p>
          </li>
        ))}
      </ul>
    </DocumentSection>
  );
}
