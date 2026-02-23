import type { Reporter, TestCase, TestResult, Suite } from '@playwright/test/reporter';
import { rootLogger } from '../utils/logger.js';

class LoggingReporter implements Reporter {
  private readonly log = rootLogger.getSubLogger({ name: 'Reporter' });

  onBegin(_config: unknown, suite: Suite): void {
    this.log.info({ totalTests: suite.allTests().length }, 'Test run started');
  }

  onTestBegin(test: TestCase): void {
    this.log.info(
      {
        test: test.title,
        file: test.location.file.replace(process.cwd(), '.'),
      },
      'Test started'
    );
  }

  onTestEnd(test: TestCase, result: TestResult): void {
    const isFailure = result.status !== 'passed' && result.status !== 'skipped';
    if (isFailure) {
      this.log.error(
        {
          test: test.title,
          status: result.status,
          duration: `${result.duration}ms`,
          retry: result.retry,
          errors: result.errors.map((e) => e.message),
        },
        'Test failed'
      );
    } else {
      this.log.info(
        {
          test: test.title,
          status: result.status,
          duration: `${result.duration}ms`,
        },
        'Test ended'
      );
    }
  }

  onEnd(result: { status: string }): void {
    this.log.info({ status: result.status }, 'Test run finished');
  }
}

export default LoggingReporter;
