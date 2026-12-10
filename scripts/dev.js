import { spawn } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

const frontend = spawn('npm', ['run', 'dev:frontend'], {
  cwd: rootDir,
  shell: true,
  stdio: 'inherit',
  env: { ...process.env }
});

const backend = spawn('npm', ['run', 'dev:backend'], {
  cwd: rootDir,
  shell: true,
  stdio: 'inherit',
  env: { ...process.env }
});

frontend.on('exit', (code) => {
  backend.kill();
  process.exit(code ?? 0);
});

backend.on('exit', (code) => {
  frontend.kill();
  process.exit(code ?? 0);
});
