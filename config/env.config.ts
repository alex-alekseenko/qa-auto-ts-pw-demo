import { z } from 'zod';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import yaml from 'js-yaml';

const testEnv = process.env.TEST_ENV || 'local';

// Read environment config from YAML
const configPath = resolve(process.cwd(), 'config', 'environments.yaml');
let rawConfig: Record<string, unknown>;
try {
  const fileContent = readFileSync(configPath, 'utf-8');
  const parsed = yaml.load(fileContent) as Record<string, Record<string, unknown>>;
  rawConfig = parsed[testEnv];
  if (!rawConfig) {
    throw new Error(
      `Environment "${testEnv}" not found in ${configPath}.\n` +
        `Available environments: ${Object.keys(parsed).join(', ')}`
    );
  }
} catch (err) {
  if ((err as NodeJS.ErrnoException).code === 'ENOENT') {
    throw new Error(
      `Config file not found: ${configPath}\n` +
        'Copy the example: cp config/environments.example.yaml config/environments.yaml'
    );
  }
  throw err;
}

const envSchema = z.object({
  base_url: z.string().url(),
  api_url: z.string().url(),
  test_username: z.string().min(1),
  test_password: z.string().min(1),
});

const validated = envSchema.safeParse(rawConfig);
if (!validated.success) {
  const formatted = validated.error.issues
    .map((issue) => `  ${issue.path.join('.')}: ${issue.message}`)
    .join('\n');
  throw new Error(
    `Configuration validation failed for "${testEnv}":\n${formatted}\n\n` +
      'Check your config/environments.yaml against config/environments.example.yaml'
  );
}

export interface EnvConfig {
  BASE_URL: string;
  API_URL: string;
  TEST_USERNAME: string;
  TEST_PASSWORD: string;
  TEST_ENV: string;
}

export const env: EnvConfig = {
  BASE_URL: validated.data.base_url,
  API_URL: validated.data.api_url,
  TEST_USERNAME: validated.data.test_username,
  TEST_PASSWORD: validated.data.test_password,
  TEST_ENV: testEnv,
};
