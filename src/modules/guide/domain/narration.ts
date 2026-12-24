export type NarrationId =
  | "greeting"
  | "name-meaning"
  | "halo-meaning"
  | "purpose"
  | "tour-choice"
  | "tour-accepted"
  | "free-exploration"
  | "acknowledgement"
  | "magnetic-field"
  | "moon-phases"
  | "salvador-arrival"
  | "about-gabriel"
  | "cloud-vision"
  | "attention-to-detail"
  | "agile-culture"
  | "career-goal"
  | "experience-routes"
  | "neukox-team"
  | "automated-deploy"
  | "team-leadership"
  | "rumo-platform";

export interface Narration {
  text: string;
  audioUrl: string;
}
