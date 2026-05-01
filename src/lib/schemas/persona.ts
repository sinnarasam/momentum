import { z } from "zod";

export const PersonaSchema = z.enum(["A", "B", "C"]);
export type Persona = z.infer<typeof PersonaSchema>;

export const PERSONA_LABEL: Record<Persona, string> = {
  A: "진로 탐색 중인 20대",
  B: "1~5년차 직장인의 커리어 전환",
  C: "자기이해 중심의 모든 성인",
};

export const PERSONA_TONE: Record<Persona, "casual" | "direct" | "editorial"> = {
  A: "casual",
  B: "direct",
  C: "editorial",
};
