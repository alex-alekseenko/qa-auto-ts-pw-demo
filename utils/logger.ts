import { Logger, ILogObj } from 'tslog';

const LOG_LEVEL_MAP: Record<string, number> = {
  silly: 0,
  trace: 1,
  debug: 2,
  info: 3,
  warn: 4,
  error: 5,
  fatal: 6,
};

export const rootLogger = new Logger<ILogObj>({
  name: 'qa-auto-ts-pw-demo',
  type: process.env.CI ? 'json' : 'pretty',
  minLevel: LOG_LEVEL_MAP[process.env.LOG_LEVEL ?? 'info'] ?? 3,
  hideLogPositionForProduction: !!process.env.CI,
  prettyLogTimeZone: 'UTC',
  stylePrettyLogs: !process.env.CI,
  prettyLogTemplate:
    '{{yyyy}}.{{mm}}.{{dd}} {{hh}}:{{MM}}:{{ss}}:{{ms}}\t{{logLevelName}}\t[{{name}}]\t',
});

export function createLogger(name: string): Logger<ILogObj> {
  return rootLogger.getSubLogger({ name });
}
