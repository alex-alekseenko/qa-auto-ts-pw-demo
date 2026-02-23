#!/usr/bin/env node
import { Command } from 'commander';
import { validateOptions } from './lib/cli-options.js';
import { buildCommand } from './lib/command-builder.js';
import { runTests, generateReport } from './lib/runner.js';

const program = new Command()
  .name('test:run')
  .description('Playwright test runner with environment and suite presets')
  .version('1.0.0')
  .option('-e, --env <name>', 'target environment (local|dev|staging|production)', 'local')
  .option(
    '-s, --suite <name...>',
    'test suite/tag to run (smoke|regression|auth|board|critical or any custom tag)'
  )
  .option(
    '-b, --browser <name...>',
    'browser project (chromium|firefox|webkit|mobile-chrome|mobile-safari)',
    ['chromium']
  )
  .option('-w, --workers <count>', 'number of parallel workers', (v: string) => parseInt(v, 10), 1)
  .option(
    '-r, --retries <count>',
    'number of retries for failed tests',
    (v: string) => parseInt(v, 10),
    1
  )
  .option('--headed', 'run in headed (visible) mode')
  .option('--ci', 'CI mode: forbidOnly, blob reporter, headless')
  .option('--shard <spec>', 'shard spec for distributed runs (e.g. 1/4)')
  .option('--debug', 'open Playwright Inspector')
  .option('--ui', 'open Playwright UI mode')
  .option('-d, --dry-run', 'print command without executing')
  .option('--report', 'generate Allure report after run')
  .argument('[files...]', 'test file paths to run')
  .action(async (files: string[], rawOpts: Record<string, unknown>) => {
    const opts = validateOptions(rawOpts);
    const { envVars, pwArgs } = buildCommand(opts, files);

    if (opts.dryRun) {
      const envStr = Object.entries(envVars)
        .map(([k, v]) => `${k}=${v}`)
        .join(' ');
      console.log(`\n  ${envStr} npx playwright test ${pwArgs.join(' ')}\n`);
      process.exit(0);
    }

    const exitCode = await runTests(envVars, pwArgs);

    if (opts.report) {
      generateReport();
    }

    process.exit(exitCode);
  });

program.parse();
