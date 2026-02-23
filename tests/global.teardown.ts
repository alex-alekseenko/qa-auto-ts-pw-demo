import { test as teardown } from '@playwright/test';
import * as fs from 'fs';
import { STORAGE_STATE_PATH } from '../config/test.config.js';

teardown('clean up auth state', async () => {
  if (fs.existsSync(STORAGE_STATE_PATH)) {
    fs.unlinkSync(STORAGE_STATE_PATH);
  }
});
