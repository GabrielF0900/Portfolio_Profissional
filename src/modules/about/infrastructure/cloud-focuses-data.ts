export type CloudFocusIcon = "servers" | "shield" | "cost";

export interface CloudFocus {
  icon: CloudFocusIcon;
  title: string;
  explanation: readonly [string, string];
}

/** O foco em robustez, segurança e custo, explicado em duas linhas curtas cada um. */
export const cloudFocusesData: readonly CloudFocus[] = [
  {
    icon: "servers",
    title: "Robustez",
    explanation: ["Se um servidor cai,", "outro assume."],
  },
  { icon: "shield", title: "Segurança", explanation: ["Só entra quem", "tem permissão."] },
  { icon: "cost", title: "Custo", explanation: ["Paga só pelo", "que usa."] },
];
