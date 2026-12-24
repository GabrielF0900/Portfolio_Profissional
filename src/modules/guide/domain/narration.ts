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
  | "moon-phases";

export interface Narration {
  text: string;
  audioUrl: string;
}
