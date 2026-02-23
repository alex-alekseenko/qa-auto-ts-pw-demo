import { spawn, execSync } from 'node:child_process';

export function runTests(envVars: Record<string, string>, pwArgs: string[]): Promise<number> {
  return new Promise((resolve) => {
    const child = spawn('npx', ['playwright', 'test', ...pwArgs], {
      env: { ...process.env, ...envVars },
      stdio: 'inherit',
      shell: true,
    });

    child.on('close', (code) => {
      resolve(code ?? 1);
    });

    child.on('error', (err) => {
      console.error(`Failed to start Playwright: ${err.message}`);
      resolve(1);
    });
  });
}

export function generateReport(): void {
  try {
    console.log('\nGenerating Allure report...');
    execSync('npx allure generate -o allure-report --clean', {
      stdio: 'inherit',
    });
    console.log('Report generated: allure-report/index.html');
  } catch {
    console.warn('Warning: Could not generate Allure report.');
  }
}
