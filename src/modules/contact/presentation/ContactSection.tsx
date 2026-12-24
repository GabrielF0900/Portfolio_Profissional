import { DocumentSection } from "@/shared/ui/DocumentSection";
import { ExternalLink } from "@/shared/ui/ExternalLink";
import { contactChannelsData } from "../infrastructure/contact-channels-data";

export function ContactSection() {
  return (
    <DocumentSection
      id="contato"
      title="Vamos trabalhar juntos?"
      introduction="Estou aberto a novos desafios, oportunidades e projetos onde tecnologia, arquitetura e boas decisões possam gerar impacto real."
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
      <p className="mt-6 text-haze">
        Moro no Brasil e estou disponível para trabalho remoto global.
      </p>
    </DocumentSection>
  );
}
