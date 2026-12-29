/**
 * Non-identifying interactions recorded locally to improve the visitor's experience.
 */
export const SIGNALS = [
  'finder-used',
  'readiness-completed',
  'article-read',
  'book-viewed',
  'return-visit',
] as const;

export type Signal = (typeof SIGNALS)[number];

export const isSignal = (value: string): value is Signal => (SIGNALS as readonly string[]).includes(value);
