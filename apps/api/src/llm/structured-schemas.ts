import { LLM_PACK } from "../schemas/cards.js";

/**
 * JSON Schemas para Structured Outputs (OpenAI / OpenRouter `response_format.json_schema`).
 * Validação de domínio (3+2, 4 opções) continua em `parse.ts`.
 */

export const packJsonSchema = {
  type: "object",
  additionalProperties: false,
  required: ["cards"],
  properties: {
    cards: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["kind", "question", "referenceAnswer", "options"],
        properties: {
          kind: { type: "string", enum: ["open", "closed"] },
          question: { type: "string" },
          referenceAnswer: { type: "string" },
          options: {
            type: "array",
            items: { type: "string" },
          },
        },
      },
    },
  },
} as const;

export const gradeJsonSchema = {
  type: "object",
  additionalProperties: false,
  required: ["grade", "feedback"],
  properties: {
    grade: {
      type: "string",
      enum: ["again", "hard", "good", "easy"],
    },
    feedback: { type: "string" },
  },
} as const;

export const packStructuredFormat = {
  name: "estudos_guia_question_pack",
  description: `Pacote fixo: ${LLM_PACK.openCount} abertas + ${LLM_PACK.closedCount} fechadas.`,
  strict: true,
  schema: packJsonSchema,
} as const;

export const gradeStructuredFormat = {
  name: "estudos_guia_grade_result",
  description: "Avaliacao da resposta do estudante.",
  strict: true,
  schema: gradeJsonSchema,
} as const;

/** Tools Anthropic (input_schema = mesmo contrato). */
export const packAnthropicTool = {
  name: "emit_question_pack",
  description: packStructuredFormat.description,
  input_schema: packJsonSchema,
} as const;

export const gradeAnthropicTool = {
  name: "emit_grade_result",
  description: gradeStructuredFormat.description,
  input_schema: gradeJsonSchema,
} as const;
