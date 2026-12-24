import type { DestinationLinkTarget } from "./DestinationLink";

/** Um objeto da cena que abre um detalhe, com o nome lido pelos leitores de tela. */
export interface SceneDetail {
  id: string;
  label: string;
  /** O texto da parada já tem um botão igual, então o teclado não precisa passar pelos dois. */
  hasButtonInText?: boolean;
  /** O objeto leva a um endereço, em vez de abrir um painel. */
  link?: DestinationLinkTarget;
}
