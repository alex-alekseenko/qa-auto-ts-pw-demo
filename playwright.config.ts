import { defineConfig, devices } from '@playwright/test';
import * as os from 'node:os';
import { env } from './config/env.config.js';
import { STORAGE_STATE_PATH, TIMEOUTS, VIEWPORT } from './config/test.config.js';

export default defineConfig({
  testDir: './tests',
  outputDir: 'test-results',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: Number(process.env.RETRIES ?? 1),
  workers: Number(process.env.WORKERS ?? 1),
  maxFailures: process.env.CI ? 10 : undefined,
  timeout: TIMEOUTS.DEFAULT,
  expect: { timeout: TIMEOUTS.ASSERTION },

  reporter: [
    ...(process.env.CI ? ([['blob']] as const) : []),
    [
      'allure-playwright',
      {
        resultsDir: 'allure-results',
        detail: true,
        suiteTitle: true,
        links: {
          issue: { urlTemplate: 'https://github.com/makeplane/plane/issues/%s' },
          tms: { urlTemplate: 'https://tms.example.com/case/%s' },
        },
        categories: [
          {
            name: 'Timeout errors',
            messageRegex: '.*[Tt]imeout.*',
            matchedStatuses: ['failed', 'broken'],
          },
          {
            name: 'Network errors',
            messageRegex: '.*net::ERR.*',
            matchedStatuses: ['broken'],
          },
          {
            name: 'Assertion errors',
            messageRegex: '.*expect.*received.*',
            matchedStatuses: ['failed'],
          },
        ],
        environmentInfo: {
          os_platform: os.platform(),
          os_version: os.release(),
          node_version: process.version,
          test_env: env.TEST_ENV,
          base_url: env.BASE_URL,
        },
      },
    ],
  ],

  use: {
    baseURL: env.BASE_URL,
    screenshot: 'only-on-failure',
    trace: process.env.CI ? 'on-first-retry' : 'retain-on-failure',
    video: {
      mode: 'retain-on-failure',
      size: VIEWPORT.DESKTOP,
    },
    actionTimeout: TIMEOUTS.ACTION,
    navigationTimeout: TIMEOUTS.NAVIGATION,
    locale: 'en-US',
    timezoneId: 'America/New_York',
    headless: process.env.HEADLESS !== 'false',
  },

  projects: [
    { name: 'setup', testMatch: /global\.setup\.ts/, teardown: 'teardown' },
    { name: 'teardown', testMatch: /global\.teardown\.ts/ },

    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'], storageState: STORAGE_STATE_PATH },
      dependencies: ['setup'],
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'], storageState: STORAGE_STATE_PATH },
      dependencies: ['setup'],
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'], storageState: STORAGE_STATE_PATH },
      dependencies: ['setup'],
    },
    {
      name: 'mobile-chrome',
      use: { ...devices['Pixel 5'], storageState: STORAGE_STATE_PATH },
      dependencies: ['setup'],
    },
    {
      name: 'mobile-safari',
      use: { ...devices['iPhone 13'], storageState: STORAGE_STATE_PATH },
      dependencies: ['setup'],
    },
  ],
});
