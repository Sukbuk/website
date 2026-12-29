import { decodeBrief, encodeBrief, type BriefSelection } from '../../../source/src/engine/brief/codec';

const vector: BriefSelection = {
  personaId: 'design-technology-lead',
  situationId: 'revit-data-reentry',
  capabilityIds: ['automation-integration', 'model-data'],
  platformIds: ['aps', 'revit'],
};

describe('brief token contract', () => {
  it('matches the shared golden vector and round-trips normalized IDs', () => {
    const token = 'b1.WyJkZXNpZ24tdGVjaG5vbG9neS1sZWFkIiwicmV2aXQtZGF0YS1yZWVudHJ5IixbImF1dG9tYXRpb24taW50ZWdyYXRpb24iLCJtb2RlbC1kYXRhIl0sWyJhcHMiLCJyZXZpdCJdXQ';
    expect(encodeBrief(vector)).toBe(token);
    expect(decodeBrief(token)).toEqual(vector);
  });

  it('sorts and deduplicates category IDs for stable sharing', () => {
    expect(encodeBrief({ ...vector, platformIds: ['revit', 'aps', 'revit'] })).toBe(encodeBrief(vector));
  });

  it('supports unset persona and situation without accepting empty capability lists', () => {
    const brief = { capabilityIds: ['workflow-automation'], platformIds: [] };
    expect(decodeBrief(encodeBrief(brief))).toEqual(brief);
    expect(() => encodeBrief({ ...brief, capabilityIds: [] })).toThrow(TypeError);
  });

  it('rejects malformed, unsupported, oversized, and non-ID payloads', () => {
    const invalid = [
      '', 'b1.', 'b2.' + encodeBrief(vector).slice(3), 'b1.%%%%',
      `b1.${'A'.repeat(2050)}`,
      `b1.${Buffer.from(JSON.stringify(['person', 'situation', ['contains spaces'], []])).toString('base64url')}`,
      `b1.${Buffer.from(JSON.stringify(['person', 'situation', [], []])).toString('base64url')}`,
    ];
    for (const token of invalid) expect(decodeBrief(token)).toBeNull();
  });
});
