import { test as base } from '@playwright/test';
import { Logger, ILogObj } from 'tslog';
import { rootLogger } from '../utils/logger.js';

interface LoggerFixture {
  log: Logger<ILogObj>;
}

export const test = base.extend<LoggerFixture>({
  log: async ({}, use, testInfo) => {
    const testLogger = rootLogger.getSubLogger({ name: testInfo.title });
    testLogger.info(
      {
        file: testInfo.file.replace(process.cwd(), '.'),
        titlePath: testInfo.titlePath,
      },
      'Test started'
    );

    await use(testLogger);

    testLogger.info(
      {
        status: testInfo.status,
        duration: `${testInfo.duration}ms`,
        retry: testInfo.retry,
      },
      'Test finished'
    );
  },
});
