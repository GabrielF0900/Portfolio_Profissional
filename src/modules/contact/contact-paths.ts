/** Junta os canais de contato ao currículo, que pertence ao módulo Sobre. */
import { profile } from "@/modules/about";
import type { SceneDetail } from "@/shared/ui/scene-detail";
import type { ContactPath } from "./domain/contact-path";
import { contactChannelsData } from "./infrastructure/contact-channels-data";

export const contactPaths: readonly ContactPath[] = [
  ...contactChannelsData.map<ContactPath>(({ id, url, ...channel }) => ({
    ...channel,
    id: `contact-${id}`,
    link: { url, destination: id === "email" ? "contato" : id },
  })),
  {
    id: "contact-resume",
    name: "Currículo",
    value: "Baixar em PDF",
    action: "Baixar o currículo em PDF",
    link: {
      url: profile.resume.url,
      downloadName: profile.resume.fileName,
      destination: "download_cv",
    },
  },
];

/** Objetos da cena que levam a cada caminho. O texto ao lado já tem os mesmos links. */
export const contactDetails: readonly SceneDetail[] = contactPaths.map(({ id, action, link }) => ({
  id,
  label: action,
  hasButtonInText: true,
  link,
}));
