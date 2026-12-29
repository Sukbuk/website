import { z } from 'zod';
import { nonEmpty, slug } from './base';

export const brandSchema = z.object({
  name: nonEmpty,
  descriptor: nonEmpty,
  tagline: nonEmpty,
  slug,
  domain: z.string().url(),
  independenceStatement: nonEmpty,
  trademarkAttribution: nonEmpty,
});

export type Brand = z.infer<typeof brandSchema>;
