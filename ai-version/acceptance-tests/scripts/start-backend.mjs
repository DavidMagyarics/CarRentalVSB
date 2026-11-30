// Starts the AI version's backend for the acceptance tests: always on a brand-new database
// (seeded with the demo accounts and fleet) and with its log written to .tmp/backend.log,
// which the UC8a test reads to check that a confirmation notification was sent.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const backend = path.resolve(root, '../backend');
const tmp = path.join(root, '.tmp');
const db = path.join(tmp, 'acceptance.db');
const logFile = path.join(tmp, 'backend.log');

fs.mkdirSync(tmp, { recursive: true });
for (const f of [db, logFile]) fs.rmSync(f, { force: true });

const python =
  process.platform === 'win32'
    ? path.join(backend, '.venv', 'Scripts', 'python.exe')
    : path.join(backend, '.venv', 'bin', 'python');
const port = process.env.BACKEND_PORT ?? '8099';

const env = { ...process.env, DATABASE_URL: `sqlite:///${db.replace(/\\/g, '/')}` };
delete env.SMTP_HOST; // notifications are only logged, never e-mailed, during the tests

const log = fs.createWriteStream(logFile, { flags: 'a' });
const child = spawn(python, ['-m', 'uvicorn', 'app.main:app', '--port', port], { cwd: backend, env });
for (const stream of [child.stdout, child.stderr]) {
  stream.on('data', (chunk) => {
    log.write(chunk);
    process.stdout.write(chunk);
  });
}
child.on('exit', (code) => process.exit(code ?? 0));
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => child.kill());
