import { APIRequestContext } from '@playwright/test';
import { createLogger } from './logger.js';

const log = createLogger('ApiHelper');

export class ApiHelper {
  constructor(private readonly request: APIRequestContext) {}

  async get<T>(url: string, options?: Record<string, unknown>): Promise<T> {
    log.debug({ url }, 'GET request');
    const response = await this.request.get(url, options);
    if (!response.ok()) {
      throw new Error(`GET ${url} failed with status ${response.status()}`);
    }
    return response.json() as Promise<T>;
  }

  async post<T>(url: string, body: unknown): Promise<T> {
    log.debug({ url }, 'POST request');
    const response = await this.request.post(url, { data: body });
    if (!response.ok()) {
      const text = await response.text();
      throw new Error(`POST ${url} failed: ${response.status()} ${text}`);
    }
    return response.json() as Promise<T>;
  }
}
