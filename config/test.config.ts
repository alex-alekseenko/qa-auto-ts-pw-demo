export const TIMEOUTS = {
  DEFAULT: 30_000,
  NAVIGATION: 30_000,
  ACTION: 15_000,
  ASSERTION: 5_000,
  ANIMATION: 500,
} as const;

export const VIEWPORT = {
  DESKTOP: { width: 1280, height: 720 },
  MOBILE: { width: 375, height: 812 },
} as const;

export const STORAGE_STATE_PATH = 'playwright/.auth/user.json';

export const TEST_TAGS = {
  SMOKE: '@smoke',
  REGRESSION: '@regression',
  AUTH: '@auth',
  CRITICAL: '@critical',
  BOARD: '@board',
} as const;
