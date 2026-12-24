export interface ContactChannel {
  id: "email" | "linkedin" | "github";
  name: string;
  value: string;
  url: string;
  /** O que acontece ao clicar, para os leitores de tela. */
  action: string;
}
