import { z } from "zod";
import { LLM_PACK, type GradeResult } from "../schemas/cards.js";
import type { GeneratedPackCard } from "./types.js";

const generatedCardSchema = z.object({
  kind: z.enum(["open", "closed"]),
  question: z.string().min(1),
  referenceAnswer: z.string().min(1),
  options: z.array(z.string()).default([]),
});

const packJsonSchema = z.object({
  cards: z.array(generatedCardSchema).length(LLM_PACK.totalCount),
});

const gradeJsonSchema = z.object({
  grade: z.enum(["again", "hard", "good", "easy"]),
  feedback: z.string().min(1),
});

export function extractJsonObject(text: string): unknown {
  const trimmed = text.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced?.[1]?.trim() ?? trimmed;
  const start = candidate.indexOf("{");
  const end = candidate.lastIndexOf("}");
  if (start < 0 || end <= start) {
    throw new Error("llm_response_missing_json");
  }
  return JSON.parse(candidate.slice(start, end + 1)) as unknown;
}

export function parsePackCards(raw: string): GeneratedPackCard[] {
  const parsed = packJsonSchema.parse(extractJsonObject(raw));
  const open = parsed.cards.filter((c) => c.kind === "open");
  const closed = parsed.cards.filter((c) => c.kind === "closed");

  if (
    open.length !== LLM_PACK.openCount ||
    closed.length !== LLM_PACK.closedCount
  ) {
    throw new Error(
      `llm_pack_invalid_composition: expected ${LLM_PACK.openCount}+${LLM_PACK.closedCount}, got ${open.length}+${closed.length}`,
    );
  }

  return [
    ...open.map((c) => ({ ...c, options: [] as string[] })),
    ...closed.map((c) => {
      if (c.options.length !== 4) {
        throw new Error("llm_closed_needs_4_options");
      }
      if (!c.options.includes(c.referenceAnswer)) {
        // Aceita gabarito que bate com opção normalizada depois; por ora exige match.
        throw new Error("llm_closed_reference_not_in_options");
      }
      return c;
    }),
  ];
}

export function parseGradeResult(raw: string): GradeResult {
  return gradeJsonSchema.parse(extractJsonObject(raw));
}
