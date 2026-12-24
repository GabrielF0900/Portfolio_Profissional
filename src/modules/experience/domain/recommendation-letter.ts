export interface RecommendationLetter {
  id: string;
  title: string;
  institution: string;
  dateLabel: string;
  quote: string;
  notes: string[];
  firstPage: { src: string; alt: string; width: number; height: number };
  document: { url: string; fileName: string };
}
