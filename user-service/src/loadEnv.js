import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const currentFilePath = fileURLToPath(import.meta.url);
const currentDirPath = dirname(currentFilePath);
const envFilePath = resolve(currentDirPath, '../.env');

dotenv.config({
  path: envFilePath,
  quiet: true
});
