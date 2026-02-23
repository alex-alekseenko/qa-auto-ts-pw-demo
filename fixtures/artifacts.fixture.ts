import { test as base } from '@playwright/test';

interface ArtifactsFixture {
  failureArtifacts: void;
}

export const test = base.extend<ArtifactsFixture>({
  failureArtifacts: [
    async ({ page }, use, testInfo) => {
      const consoleLogs: Array<{ type: string; text: string; timestamp: string }> = [];
      const networkLogs: Array<{ method: string; url: string; status: number }> = [];
      const pageErrors: Array<{ message: string; stack?: string; timestamp: string }> = [];

      page.on('console', (msg) => {
        consoleLogs.push({
          type: msg.type(),
          text: msg.text(),
          timestamp: new Date().toISOString(),
        });
      });

      page.on('pageerror', (err) => {
        pageErrors.push({
          message: err.message,
          stack: err.stack,
          timestamp: new Date().toISOString(),
        });
      });

      page.on('response', (res) => {
        networkLogs.push({
          method: res.request().method(),
          url: res.url(),
          status: res.status(),
        });
      });

      page.on('requestfailed', (req) => {
        networkLogs.push({
          method: req.method(),
          url: req.url(),
          status: 0,
        });
      });

      await use();

      if (testInfo.status !== testInfo.expectedStatus) {
        await testInfo.attach('console-logs', {
          body: JSON.stringify(consoleLogs, null, 2),
          contentType: 'application/json',
        });

        await testInfo.attach('network-log', {
          body: JSON.stringify(networkLogs, null, 2),
          contentType: 'application/json',
        });

        if (pageErrors.length > 0) {
          await testInfo.attach('page-errors', {
            body: JSON.stringify(pageErrors, null, 2),
            contentType: 'application/json',
          });
        }

        await testInfo.attach('failure-url', {
          body: page.url(),
          contentType: 'text/plain',
        });
      }
    },
    { auto: true },
  ],
});
