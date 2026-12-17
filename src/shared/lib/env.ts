import 'server-only';
import { z } from 'zod';

const optionalUrl = z.preprocess(
  (value) => (value === '' ? undefined : value),
  z.string().url().optional(),
);

/** Server-side configuration, validated once at startup: a typo in a URL fails loudly. */
const schema = z.object({
  INGEST_API_URL: optionalUrl,
  GATEWAY_API_URL: optionalUrl,
  GATEWAY_API_KEY: z.string().optional(),
});

export const env = schema.parse(process.env);
