import type { Finder, FinderQuestion } from '../../content/schema';

export type FinderAnswers = Record<string, string>;

export interface RankedCapability {
  capabilityId: string;
  score: number;
  share: number;
  reasons: string[];
}

export interface Recommendation {
  primary: RankedCapability | null;
  alternatives: RankedCapability[];
  answered: number;
  total: number;
  complete: boolean;
}

const ALTERNATIVE_FLOOR = 0.4;
const MAX_ALTERNATIVES = 2;

function chosenOption(question: FinderQuestion, answers: FinderAnswers) {
  const optionId = Object.hasOwn(answers, question.id) ? answers[question.id] : undefined;
  return optionId === undefined ? undefined : question.options.find((option) => option.id === optionId);
}

export function rankCapabilities(finder: Finder, answers: FinderAnswers, capabilityIds: readonly string[]): RankedCapability[] {
  const order = [...new Set(capabilityIds)];
  const entries = new Map(order.map((id) => [id, { score: 0, reasons: [] as string[] }]));

  for (const question of finder.questions) {
    const option = chosenOption(question, answers);
    if (!option) continue;
    for (const [capabilityId, weight] of Object.entries(option.weights ?? {})) {
      const entry = entries.get(capabilityId);
      if (!entry || weight === 0) continue;
      entry.score += weight;
      entry.reasons.push(option.label);
    }
  }

  const totalScore = [...entries.values()].reduce((sum, entry) => sum + Math.max(entry.score, 0), 0);
  const ranked = order
    .map((capabilityId) => {
      const entry = entries.get(capabilityId)!;
      return {
        capabilityId,
        score: entry.score,
        share: totalScore > 0 ? Math.max(entry.score, 0) / totalScore : 0,
        reasons: entry.reasons,
      };
    })
    .sort((a, b) => b.score - a.score);

  if (!ranked.some((item) => item.score > 0)) {
    const fallbackIndex = ranked.findIndex((item) => item.capabilityId === finder.fallback);
    if (fallbackIndex > 0) ranked.unshift(...ranked.splice(fallbackIndex, 1));
  }
  return ranked;
}

export function recommend(finder: Finder, answers: FinderAnswers, capabilityIds: readonly string[]): Recommendation {
  const ranked = rankCapabilities(finder, answers, capabilityIds);
  const primary = ranked[0] ?? null;
  const alternatives = primary
    ? ranked.slice(1).filter((item) => item.score > 0 && item.score >= primary.score * ALTERNATIVE_FLOOR).slice(0, MAX_ALTERNATIVES)
    : [];
  const answered = finder.questions.filter((question) => chosenOption(question, answers)).length;
  return { primary, alternatives, answered, total: finder.questions.length, complete: answered === finder.questions.length };
}

export function nextQuestion(finder: Finder, answers: FinderAnswers): FinderQuestion | null {
  return finder.questions.find((question) => !chosenOption(question, answers)) ?? null;
}
