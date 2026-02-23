import type { CliOptions } from './cli-options.js';

export interface CommandParts {
  envVars: Record<string, string>;
  pwArgs: string[];
}

function suitesToGrep(suites: string[]): string {
  return suites.map((s) => `@${s}`).join('|');
}

export function buildCommand(opts: CliOptions, files: string[]): CommandParts {
  const envVars: Record<string, string> = {};
  const pwArgs: string[] = [];

  // Environment
  envVars.TEST_ENV = opts.env;

  // CI mode (applied first so explicit flags can override)
  if (opts.ci) {
    envVars.CI = 'true';
    envVars.HEADLESS = 'true';
  }

  // Workers
  envVars.WORKERS = String(opts.workers);
  pwArgs.push(`--workers=${opts.workers}`);

  // Retries
  envVars.RETRIES = String(opts.retries);
  pwArgs.push(`--retries=${opts.retries}`);

  // Headed (overrides CI headless if both given)
  if (opts.headed) {
    envVars.HEADLESS = 'false';
    pwArgs.push('--headed');
  }

  // Browser / project selection (default: chromium)
  const browsers = opts.browser?.length ? opts.browser : ['chromium'];
  for (const b of browsers) {
    pwArgs.push(`--project=${b}`);
  }

  // Suite -> grep
  if (opts.suite?.length) {
    pwArgs.push('--grep', suitesToGrep(opts.suite));
  }

  // Shard
  if (opts.shard) {
    pwArgs.push(`--shard=${opts.shard}`);
  }

  // Debug / UI
  if (opts.debug) pwArgs.push('--debug');
  if (opts.ui) pwArgs.push('--ui');

  // Test files (positional)
  pwArgs.push(...files);

  return { envVars, pwArgs };
}
