import { mockGeneratePack } from "../../data/cards-mock.js";
import type { FlashCard, GradeResult, StudyNote } from "../../schemas/cards.js";
import { gradeAnswer as localGrade } from "../../services/grader.js";
import type {
  GeneratePackOptions,
  GeneratePackResult,
  LlmProvider,
  LlmProviderInfo,
} from "../types.js";

export const mockProviderInfo: LlmProviderInfo = {
  id: "mock",
  name: "Mock (local)",
  auth: "api_key",
  envKey: "",
  defaultBaseUrl: "",
  defaultModel: "local-mock",
  openaiCompatible: false,
  docsUrl: "",
};

export class MockLlmProvider implements LlmProvider {
  readonly info = mockProviderInfo;

  async generatePack(
    note: StudyNote,
    options?: GeneratePackOptions,
  ): Promise<GeneratePackResult> {
    const difficulty = options?.difficulty ?? 1;
    const cards = mockGeneratePack(note).map((c) => ({
      kind: c.kind,
      question: `[N${difficulty}] ${c.question}`,
      referenceAnswer: c.referenceAnswer,
      options: c.options,
    }));
    return {
      cards,
      model: this.info.defaultModel,
      provider: "mock",
    };
  }

  async gradeAnswer(card: FlashCard, userAnswer: string): Promise<GradeResult> {
    return localGrade(card, userAnswer);
  }
}
