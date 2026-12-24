export type CertificationStatus = "earned" | "in-progress";

export interface Certification {
  slug: string;
  title: string;
  /** Nome curto, usado nos cartões da cena 3D. */
  shortTitle?: string;
  issuer: string;
  level?: string;
  kind: "certification" | "certificate";
  status: CertificationStatus;
  examCode?: string;
  dateLabel: string;
  summary: string;
  keyPoints: string[];
  image: { src: string; alt: string };
  /** As principais têm satélite próprio na cena 3D. */
  isMain: boolean;
  credentialUrl?: string;
  documentUrl?: string;
}
