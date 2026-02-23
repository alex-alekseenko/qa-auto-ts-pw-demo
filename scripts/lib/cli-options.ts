import { z } from 'zod';

const VALID_ENVS = ['local', 'dev', 'staging', 'production'] as const;
const VALID_BROWSERS = ['chromium', 'firefox', 'webkit', 'mobile-chrome', 'mobile-safari'] as const;

export const cliSchema = z.object({
  env: z.enum(VALID_ENVS).default('local'),
  suite: z.array(z.string().min(1)).optional(),
  browser: z.array(z.enum(VALID_BROWSERS)).optional(),
  workers: z.number().int().min(1).default(1),
  retries: z.number().int().min(0).default(1),
  headed: z.boolean().default(false),
  ci: z.boolean().default(false),
  shard: z
    .string()
    .regex(/^\d+\/\d+$/, 'Shard must be in format x/y (e.g. 1/4)')
    .optional(),
  debug: z.boolean().default(false),
  ui: z.boolean().default(false),
  dryRun: z.boolean().default(false),
  report: z.boolean().default(false),
});

export type CliOptions = z.infer<typeof cliSchema>;

export function validateOptions(raw: Record<string, unknown>): CliOptions {
  const result = cliSchema.safeParse(raw);
  if (!result.success) {
    const formatted = result.error.issues
      .map((issue) => `  ${issue.path.join('.')}: ${issue.message}`)
      .join('\n');
    console.error(`\nInvalid CLI options:\n${formatted}\n`);
    process.exit(1);
  }
  return result.data;
}
