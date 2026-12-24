export type SkillId =
  | "communication"
  | "teamwork"
  | "problem-solving"
  | "critical-thinking"
  | "adaptability"
  | "technical-leadership"
  | "time-management"
  | "continuous-learning";

/** Habilidade interpessoal que acompanha o trabalho técnico. */
export interface Skill {
  id: SkillId;
  name: string;
}
