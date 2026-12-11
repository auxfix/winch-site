/*
 * Tiny static server for the built dist/ — serves the site under its GitHub
 * Pages base path (/winch-site/) so local a11y, link and Lighthouse checks
 * see exactly what Pages will serve.
 */
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../dist/', import.meta.url));
const BASE = '/winch-site/';
const PORT = Number(process.env.PORT || 4321);

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.json': 'application/json',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml',
};

createServer(async (req, res) => {
  try {
    let p = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    if (p === BASE || p.startsWith(BASE)) p = p.slice(BASE.length);
    if (p === '/' || p === '') p = 'index.html';
    p = p.replace(/^\/+/, '');
    if (p.endsWith('/')) p += 'index.html';
    const file = join(ROOT, normalize(p).split(sep).join(sep));
    if (!file.startsWith(ROOT)) throw new Error('outside dist');
    const body = await readFile(file);
    res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' });
    res.end(body);
  } catch {
    res.writeHead(404, { 'content-type': 'text/plain' });
    res.end('not found');
  }
}).listen(PORT, () => {
  console.log(`listening on http://localhost:${PORT}${BASE}`);
});
