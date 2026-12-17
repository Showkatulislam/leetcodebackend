import 'dotenv/config';
import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),

  PORT: z.coerce.number().int().positive().default(5000),

  API_PREFIX: z.string().default('/api/v1'),

  DATABASE_URL: z.string().url(),

  EXECUTION_TIMEOUT: z.coerce.number().int().positive().default(5000),

  MAX_CODE_SIZE: z.coerce.number().int().positive().default(100000),
});

const parsedEnv = envSchema.safeParse(process.env);

if (!parsedEnv.success) {
  console.error('Invalid environment variables:');
  console.error(parsedEnv.error.format());

  process.exit(1);
}

export const env = parsedEnv.data;
