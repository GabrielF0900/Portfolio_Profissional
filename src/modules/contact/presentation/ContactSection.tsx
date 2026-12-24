import { DocumentSection } from "@/shared/ui/DocumentSection";
import { ExternalLink } from "@/shared/ui/ExternalLink";
import { contactChannelsData } from "../infrastructure/contact-channels-data";
import { connectedPlanetStopData, contactPathsStopData } from "../infrastructure/contact-stops-data";

export function ContactSection() {
  return (
    <DocumentSection
      id="contato"
      title={contactPathsStopData.title}
      introduction={contactPathsStopData.description}
    >
      <dl>
        {contactChannelsData.map(({ id, name, value, url }) => (
          <div key={id} className="flex flex-wrap gap-x-10 border-t border-mist/20 py-5">
            <dt className="w-28 font-semibold text-apricot">{name}</dt>
            <dd className="break-all">
              <ExternalLink href={url} destination={id === "email" ? "contato" : id}>
                {value}
              </ExternalLink>
            </dd>
          </div>
        ))}
      </dl>
      <p className="mt-6 text-haze">{connectedPlanetStopData.description}</p>
    </DocumentSection>
  );
}
