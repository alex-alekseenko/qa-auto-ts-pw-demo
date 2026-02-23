import { defineConfig } from 'allure';

export default defineConfig({
  name: 'qa-auto-ts-pw-demo Test Report',
  output: './allure-report',
  historyPath: './history.jsonl',
  plugins: {
    awesome: {
      options: {
        reportName: 'qa-auto-ts-pw-demo',
        singleFile: false,
      },
    },
  },
});
