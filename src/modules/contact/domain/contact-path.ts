import type { ContactChannel } from "./contact-channel";

/** Canais de contato e o currículo: tudo o que a pessoa pode abrir na seção. */
export type ContactPathId = `contact-${ContactChannel["id"] | "resume"}`;

export interface ContactPath extends Omit<ContactChannel, "id" | "url"> {
  id: ContactPathId;
  link: {
    url: string;
    /** Nome do arquivo, quando o caminho é um download. */
    downloadName?: string;
    /** Nome registrado nas estatísticas de visita. */
    destination: string;
  };
}
