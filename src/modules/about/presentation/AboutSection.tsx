import Image from "next/image";
import { DocumentSection } from "@/shared/ui/DocumentSection";
import { DownloadLink } from "@/shared/ui/DownloadLink";
import { profileData } from "../infrastructure/profile-data";

export function AboutSection() {
  const { displayName, role, biography, strengths, goal, photo, resume } = profileData;

  return (
    <DocumentSection id="sobre" title="Sobre mim">
      <div className="grid gap-10 md:grid-cols-[1fr_18rem]">
        <div className="max-w-prose space-y-4 text-haze">
          <p className="text-xl text-white">Olá, sou {displayName}.</p>
          <p>{role}</p>
          {biography.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
        <Image
          src={photo.src}
          alt={photo.alt}
          width={photo.width}
          height={photo.height}
          sizes="288px"
          className="w-full max-w-72 rounded-xl"
        />
      </div>
      <dl className="mt-12">
        {strengths.map(({ title, description }) => (
          <div key={title} className="border-t border-mist/20 py-6 md:grid md:grid-cols-[18rem_1fr] md:gap-10">
            <dt className="text-xl font-semibold">{title}</dt>
            <dd className="max-w-prose text-haze">{description}</dd>
          </div>
        ))}
        <div className="border-t border-mist/20 py-6 md:grid md:grid-cols-[18rem_1fr] md:gap-10">
          <dt className="text-xl font-semibold">Objetivo</dt>
          <dd className="max-w-prose text-haze">{goal}</dd>
        </div>
      </dl>
      <DownloadLink href={resume.url} fileName={resume.fileName} analyticsEvent="download_cv">
        Baixar currículo
      </DownloadLink>
    </DocumentSection>
  );
}
