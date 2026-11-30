import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const BACKEND_PORT = 8099;
export const FRONTEND_PORT = 5199;
export const API_URL = `http://localhost:${BACKEND_PORT}`;
export const APP_URL = `http://localhost:${FRONTEND_PORT}`;

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const TMP_DIR = path.join(ROOT, '.tmp');
export const DB_FILE = path.join(TMP_DIR, 'acceptance.db');
export const BACKEND_LOG = path.join(TMP_DIR, 'backend.log');
