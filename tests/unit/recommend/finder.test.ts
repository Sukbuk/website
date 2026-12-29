import { content } from '../../../source/src/content';
import type { Finder } from '../../../source/src/content/schema';
import { nextQuestion, rankCapabilities, recommend } from '../../../source/src/engine/recommend';

const { finder } = content;
const capabilityIds = content.capabilities.map((capability) => capability.id);

const fixture: Finder = {
  fallback: 'b',
  questions: [
    {
      id: 'goal',
      prompt: 'Goal',
      options: [
        { id: 'one', label: 'Option one', weights: { a: 4, b: 2, c: 1 } },
        { id: 'two', label: 'Option two', weights: { c: 5 } },
        { id: 'tie', label: 'Option tie', weights: { a: 2, c: 2 } },
      ],
    },
    {
      id: 'stage',
      prompt: 'Stage',
      options: [
        { id: 'idea', label: 'Idea', weights: { b: 3 } },
        { id: 'live', label: 'Live', weights: {} },
      ],
    },
  ],
};

const ids = (ranked: { capabilityId: string }[]) => ranked.map((item) => item.capabilityId);

describe('rankCapabilities', () => {
  it('adds selected weights, reasons and normalized score shares', () => {
    const ranked = rankCapabilities(fixture, { goal: 'one', stage: 'idea' }, ['a', 'b', 'c']);
    expect(ranked.map((item) => [item.capabilityId, item.score])).toEqual([['b', 5], ['a', 4], ['c', 1]]);
    expect(ranked[0].reasons).toEqual(['Option one', 'Idea']);
    expect(ranked[0].share).toBeCloseTo(0.5);
    expect(ranked.reduce((sum, item) => sum + item.share, 0)).toBeCloseTo(1);
  });

  it('breaks ties by catalog order, skips unknown answers and honors the fallback', () => {
    expect(ids(rankCapabilities(fixture, { goal: 'tie' }, ['c', 'a']))).toEqual(['c', 'a']);
    expect(ids(rankCapabilities(fixture, { goal: 'two', ghost: 'one' }, ['x', 'c', 'a']))).toEqual(['c', 'x', 'a']);
    expect(ids(rankCapabilities(fixture, {}, ['a', 'b', 'c']))).toEqual(['b', 'a', 'c']);
  });

  it('ignores inherited answer keys and tolerates JSON options without weights', () => {
    const inherited = Object.create({ goal: 'two' }) as Record<string, string>;
    expect(rankCapabilities(fixture, inherited, ['a', 'b', 'c'])).toEqual(rankCapabilities(fixture, {}, ['a', 'b', 'c']));
    const bare = {
      fallback: 'b',
      questions: [{ id: 'goal', prompt: 'g', options: [{ id: 'one', label: 'One' }, { id: 'two', label: 'Two' }] }],
    } as unknown as Finder;
    expect(ids(rankCapabilities(bare, { goal: 'one' }, ['a', 'b']))).toEqual(['b', 'a']);
  });
});

describe('recommend', () => {
  it('returns a ranked shortlist and accurate progress', () => {
    const result = recommend(fixture, { goal: 'one', stage: 'idea' }, ['a', 'b', 'c']);
    expect(result.primary?.capabilityId).toBe('b');
    expect(ids(result.alternatives)).toEqual(['a']);
    expect([result.answered, result.total, result.complete]).toEqual([2, 2, true]);
  });

  it('returns no alternatives without a positive score and null with an empty catalog', () => {
    expect(recommend(fixture, {}, ['a', 'b', 'c']).alternatives).toEqual([]);
    expect(recommend(fixture, {}, []).primary).toBeNull();
  });

  it('references only capabilities in the public catalog and falls back before answers', () => {
    const known = new Set(capabilityIds);
    expect(known.has(finder.fallback)).toBe(true);
    for (const question of finder.questions) {
      for (const option of question.options) {
        for (const id of Object.keys(option.weights)) expect(known.has(id)).toBe(true);
      }
    }
    expect(recommend(finder, {}, capabilityIds).primary?.capabilityId).toBe(finder.fallback);
    expect(recommend(finder, { situation: 'repeat-work' }, capabilityIds).primary?.capabilityId).toBe('automation-integration');
  });
});

describe('nextQuestion', () => {
  it('returns the first unanswered question and ignores invalid answer ids', () => {
    expect(nextQuestion(fixture, {})?.id).toBe('goal');
    expect(nextQuestion(fixture, { goal: 'one' })?.id).toBe('stage');
    expect(nextQuestion(fixture, { goal: 'invalid' })?.id).toBe('goal');
    expect(nextQuestion(fixture, { goal: 'one', stage: 'live' })).toBeNull();
  });
});
