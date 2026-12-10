import { spawn } from 'child_process';
import net from 'net';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const port = Number(process.env.PORT || 5000);
const entryPoint = path.join(__dirname, 'server.js');

function isPortInUse(portNumber) {
  return new Promise((resolve) => {
    const server = net.createServer();

    server.once('error', (error) => {
      resolve(error.code === 'EADDRINUSE');
    });

    server.once('listening', () => {
      server.close(() => resolve(false));
    });

    server.listen(portNumber, '127.0.0.1');
  });
}

function clearPortIfNeeded(portNumber) {
  if (process.platform !== 'win32') {
    return Promise.resolve();
  }

  return new Promise((resolve, reject) => {
    const powershell = spawn(
      'powershell',
      [
        '-NoProfile',
        '-Command',
        `Get-NetTCPConnection -LocalPort ${portNumber} -State Listen -ErrorAction SilentlyContinue | Select-Object -ExpandProperty OwningProcess | ForEach-Object { Stop-Process -Id $_ -Force -ErrorAction SilentlyContinue }`
      ],
      { stdio: 'ignore' }
    );

    powershell.on('error', reject);
    powershell.on('close', (code) => resolve(code === 0));
  });
}

async function main() {
  const inUse = await isPortInUse(port);
  if (inUse) {
    console.log(`Port ${port} is already in use. Clearing the existing listener and restarting the backend...`);
    await clearPortIfNeeded(port);
  }

  const child = spawn(process.execPath, [entryPoint], {
    cwd: __dirname,
    stdio: 'inherit',
    env: { ...process.env, PORT: String(port) }
  });

  child.on('exit', (code) => {
    process.exit(code ?? 0);
  });
}

main().catch((error) => {
  console.error('Backend startup failed:', error.message);
  process.exit(1);
});
