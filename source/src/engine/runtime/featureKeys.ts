/**
 * Feature keys duplicated as plain values so the browser never imports the Zod schema file.
 * validate.ts asserts this list equals FEATURE_KEYS in content/schemas/engine.ts.
 */
export const FEATURE_KEYS_RUNTIME = [
  'palette', 'toolkit', 'opportunity', 'readiness', 'radar', 'insights', 'booking', 'trust',
] as const;
