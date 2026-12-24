import { AboutSection, profile } from "@/modules/about";
import { CertificationsSection } from "@/modules/certifications";
import { ContactSection } from "@/modules/contact";
import { ExperienceSection } from "@/modules/experience";
import { NameLogo } from "@/modules/opening";
import { ProjectsSection } from "@/modules/projects";
import { TechnologiesSection } from "@/modules/technologies";
import { getLastUpdateFormatted } from "@/shared/site/last-update";
import { journeySectionsData } from "../infrastructure/journey-sections-data";

/** Portfólio completo em uma página de leitura. */
export function TextVersion() {
  return (
    <div className="mx-auto max-w-6xl px-6 pb-28 md:px-10">
      <header id="inicio" className="pb-10 pt-16 md:pt-24">
        <NameLogo className="h-4" />
        <h1 className="mt-14 max-w-3xl text-balance text-4xl font-light tracking-tight md:text-6xl">
          <span className="sr-only">{profile.displayName}: </span>
          {profile.headline}
        </h1>
        <p className="mt-6 text-lg text-haze">{profile.positioning}</p>
        <nav aria-label="Seções do portfólio" className="mt-10 flex flex-wrap gap-x-6 gap-y-2">
          {journeySectionsData
            .filter(({ id }) => id !== "inicio")
            .map(({ id, label }) => (
              <a key={id} href={`#${id}`} className="text-link min-h-8">
                {label}
              </a>
            ))}
        </nav>
      </header>
      <main>
        <AboutSection />
        <ExperienceSection />
        <CertificationsSection />
        <ProjectsSection />
        <TechnologiesSection />
        <ContactSection />
      </main>
      <footer className="border-t border-mist/20 pt-6 text-sm text-haze">
        Última atualização: {getLastUpdateFormatted()}
      </footer>
    </div>
  );
}
