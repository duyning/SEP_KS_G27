/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Cấu hình và vận hành.
 * Cung cấp các định danh và thao tác dùng cho «intellij-dev».
 * Điểm đọc đầu tiên gồm «stop».
 * intellij-dev.mjs · F00135 · docs/modules/M04.md.
 */
import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { spawn } from 'node:child_process';

// Monitor the JVM too: IntelliJ's forced Stop may bypass Java shutdown hooks.
const parentPid = Number(process.argv[2]);
if (!Number.isSafeInteger(parentPid) || parentPid <= 0) throw new Error('A parent JVM PID is required.');
let server;
let installer;
let stopping = false;
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «stopping».
 * Nhận «code» · mã từ bên gọi.
 * Điểm gọi chính gồm «clearInterval», «installer.kill», «server.close», «process.exit».
 */
async function stop(code) {
  if (stopping) return;
  stopping = true;
  clearInterval(parentMonitor);
  installer?.kill();
  await server?.close();
  process.exit(code);
}
const parentMonitor = setInterval(() => {
  try { process.kill(parentPid, 0); } catch { void stop(0); }
}, 1000);
process.on('SIGTERM', () => void stop(0));
process.on('SIGINT', () => void stop(0));

try {
  const { dependencies, devDependencies } = JSON.parse(readFileSync('package.json', 'utf8'));
  const missingDependencies = Object.keys({ ...dependencies, ...devDependencies })
    .filter(name => !existsSync(resolve('node_modules', name, 'package.json')));
  if (missingDependencies.length > 0) {
    const nodeDirectory = dirname(process.execPath);
    const candidates = [
      resolve(nodeDirectory, '../node_modules/pnpm/bin/pnpm.mjs'),
      resolve(nodeDirectory, 'node_modules/npm/bin/npm-cli.js'),
      resolve(nodeDirectory, '../lib/node_modules/npm/bin/npm-cli.js'),
    ];
    const manager = candidates.find(existsSync);
    if (!manager) throw new Error('Dependencies are missing. Install Node.js with npm, then run npm install in frontend.');
    console.log(`[frontend] Installing missing dependencies: ${missingDependencies.join(', ')}`);
    await new Promise((accept, reject) => {
      installer = spawn(process.execPath, [manager, 'install'], { stdio: 'inherit' });
      installer.once('error', reject);
      installer.once('exit', code => code === 0 ? accept() : reject(new Error(`Dependency installation failed (${code}).`)));
    });
    installer = undefined;
  }
  const { createServer } = await import('vite');
  server = await createServer({ server: { host: '127.0.0.1', port: 5173, strictPort: true } });
  await server.listen();
  console.log('[frontend] Preparing browser modules...');
  await server.warmupRequest('/src/main.jsx');
  console.log('\n[frontend] Ready: http://127.0.0.1:5173/login');
  console.log(`[frontend] API: ${process.env.API_TARGET || 'http://localhost:8080'}`);
} catch (error) {
  console.error('[frontend]', error);
  await stop(1);
}
