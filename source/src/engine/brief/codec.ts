export interface BriefSelection {
  personaId?: string;
  situationId?: string;
  capabilityIds: string[];
  platformIds: string[];
}

const PREFIX = 'b1.';
const MAX_TOKEN_LENGTH = 2048;
const MAX_CAPABILITIES = 12;
const MAX_PLATFORMS = 12;
const MAX_ID_LENGTH = 48;
const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';

function toBase64Url(bytes: Uint8Array): string {
  let out = '';
  let acc = 0;
  let bits = 0;
  for (const byte of bytes) {
    acc = (acc << 8) | byte;
    bits += 8;
    while (bits >= 6) {
      bits -= 6;
      out += ALPHABET[(acc >> bits) & 63];
    }
    acc &= (1 << bits) - 1;
  }
  if (bits > 0) out += ALPHABET[(acc << (6 - bits)) & 63];
  return out;
}

function fromBase64Url(text: string): Uint8Array | null {
  if (!/^[A-Za-z0-9_-]*$/.test(text) || text.length % 4 === 1) return null;
  const out = new Uint8Array(Math.floor((text.length * 3) / 4));
  let acc = 0;
  let bits = 0;
  let n = 0;
  for (const ch of text) {
    acc = (acc << 6) | ALPHABET.indexOf(ch);
    bits += 6;
    if (bits >= 8) {
      bits -= 8;
      out[n++] = (acc >> bits) & 0xff;
    }
    acc &= (1 << bits) - 1;
  }
  return out;
}

function validId(value: unknown): value is string {
  return typeof value === 'string'
    && value.length <= MAX_ID_LENGTH
    && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value);
}

function normalizeIds(value: unknown, max: number, min: number): string[] | null {
  if (!Array.isArray(value) || value.length < min || value.length > max || !value.every(validId)) return null;
  return [...new Set(value)].sort();
}

function compact(brief: BriefSelection): [string | null, string | null, string[], string[]] {
  const personaId = brief.personaId === undefined ? null : brief.personaId;
  const situationId = brief.situationId === undefined ? null : brief.situationId;
  const capabilityIds = normalizeIds(brief.capabilityIds, MAX_CAPABILITIES, 1);
  const platformIds = normalizeIds(brief.platformIds, MAX_PLATFORMS, 0);
  if ((personaId !== null && !validId(personaId))
    || (situationId !== null && !validId(situationId))
    || !capabilityIds || !platformIds) {
    throw new TypeError('Brief selections must use valid IDs and include 1–12 capabilities and at most 12 platforms.');
  }
  return [personaId, situationId, capabilityIds, platformIds];
}

/** Encodes category IDs only. Never put names, contact details, notes, commercial terms, or client data in a brief token. */
export function encodeBrief(brief: BriefSelection): string {
  return PREFIX + toBase64Url(new TextEncoder().encode(JSON.stringify(compact(brief))));
}

/** Invalid, malformed, or unsupported tokens return null. */
export function decodeBrief(token: string): BriefSelection | null {
  try {
    if (typeof token !== 'string' || token.length > MAX_TOKEN_LENGTH || !token.startsWith(PREFIX)) return null;
    const bytes = fromBase64Url(token.slice(PREFIX.length));
    if (!bytes) return null;
    const parsed: unknown = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
    if (!Array.isArray(parsed) || parsed.length !== 4) return null;
    const [personaId, situationId, capabilityIds, platformIds] = parsed as unknown[];
    if ((personaId !== null && !validId(personaId))
      || (situationId !== null && !validId(situationId))) return null;
    const capabilities = normalizeIds(capabilityIds, MAX_CAPABILITIES, 1);
    const platforms = normalizeIds(platformIds, MAX_PLATFORMS, 0);
    if (!capabilities || !platforms) return null;
    return {
      ...(personaId !== null && { personaId }),
      ...(situationId !== null && { situationId }),
      capabilityIds: capabilities,
      platformIds: platforms,
    };
  } catch {
    return null;
  }
}
