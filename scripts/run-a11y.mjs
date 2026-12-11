/*
 * Runs pa11y-ci (axe-style WCAG2AA audit, zero error violations allowed)
 * against the built site served from dist/ under its Pages base path.
 */
import { spawn } from 'node:child_process';

const server = spawn('node', [new URL('./serve-dist.mjs', import.meta.url).pathname], {
  stdio: ['ignore', 'pipe', 'inherit'],
  env: process.env,
});

function shutdown(code) {
  server.kill();
  process.exit(code);
}

const timer = setTimeout(
  () => {
    console.error('a11y check timed out');
    shutdown(1);
  },
  5 * 60 * 1000,
);

server.stdout.on('data', async (chunk) => {
  if (!String(chunk).includes('listening')) return;
  const pa11y = spawn('npx', ['pa11y-ci', '--config', '.pa11yci.json'], {
    stdio: 'inherit',
    env: process.env,
  });
  pa11y.on('exit', (code) => {
    clearTimeout(timer);
    shutdown(code ?? 1);
  });
  pa11y.on('error', (e) => {
    console.error(e);
    clearTimeout(timer);
    shutdown(1);
  });
});
