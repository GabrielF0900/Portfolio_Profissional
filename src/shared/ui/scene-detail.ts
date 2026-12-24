/** Um objeto da cena que abre um detalhe, com o nome lido pelos leitores de tela. */
export interface SceneDetail {
  id: string;
  label: string;
  /** O texto da parada já tem um botão igual, então o teclado não precisa passar pelos dois. */
  hasButtonInText?: boolean;
}
