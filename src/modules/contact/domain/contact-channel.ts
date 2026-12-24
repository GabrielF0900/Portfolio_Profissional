export interface ContactChannel {
  id: "email" | "linkedin" | "github";
  name: string;
  value: string;
  url: string;
}
