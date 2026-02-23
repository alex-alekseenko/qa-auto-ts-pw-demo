declare global {
  namespace NodeJS {
    interface ProcessEnv {
      TEST_ENV?: 'local' | 'dev' | 'staging' | 'production';
      BASE_URL?: string;
      API_URL?: string;
      TEST_USERNAME?: string;
      TEST_PASSWORD?: string;
      TIMEOUT?: string;
      RETRIES?: string;
      WORKERS?: string;
      LOG_LEVEL?: string;
      HEADLESS?: string;
      CI?: string;
    }
  }
}

export {};
