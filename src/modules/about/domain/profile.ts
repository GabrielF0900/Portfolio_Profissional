export interface Strength {
  title: string;
  description: string;
}

export interface Profile {
  fullName: string;
  displayName: string;
  headline: string;
  positioning: string;
  role: string;
  biography: string[];
  /** Tecnologias que ganham destaque dentro da biografia. */
  highlightedTerms: string[];
  strengths: Strength[];
  goal: string;
  photo: { src: string; alt: string; width: number; height: number };
  resume: { url: string; fileName: string };
}
