import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(fileURLToPath(new URL('../', import.meta.url)));
const port = Number(process.env.PORT || 5500);
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.json': 'application/json' };
http.createServer(async (req, res) => {
  try {
    const path = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    const parts = path.split('/');
    if (parts.some(p => p.startsWith('.') || ['node_modules', 'test-results', 'playwright-report'].includes(p))) throw Error('Forbidden');
    const file = resolve(root, '.' + (path.endsWith('/') ? path + 'index.html' : path));
    if (!file.startsWith(root + sep) || !(await stat(file)).isFile()) throw Error('Not found');
    if (path==='/maps-config.js' && process.env.MAPS_KEY_FILE) {
      // The browser key stays outside the repository and is injected at runtime.
      const key = (await readFile(process.env.MAPS_KEY_FILE, 'utf8').catch(() => '')).trim();
      res.writeHead(200,{'Content-Type':'text/javascript','Cache-Control':'no-store'});
      return res.end('window.PROJECT100M_MAPS_KEY=' + JSON.stringify(key) + ';');
    }
    if (process.env.LOCAL_ONLY==='1') {
      // MAPS=1 opens the policy for Google Maps only; Supabase stays blocked.
      res.setHeader('Content-Security-Policy', process.env.MAPS==='1'
        ? "default-src 'self'; script-src 'self' 'unsafe-eval' blob: https://maps.googleapis.com https://maps.gstatic.com; worker-src blob:; connect-src data: blob: https://maps.googleapis.com https://maps.gstatic.com; frame-src https://www.google.com https://maps.google.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data: blob: https://*.googleapis.com https://*.gstatic.com https://*.google.com"
        : "default-src 'self'; connect-src 'none'; style-src 'self' 'unsafe-inline'; img-src 'self' data:");
      if (path==='/cloud-config.js') {
        res.writeHead(200,{'Content-Type':'text/javascript'});
        return res.end('window.PROJECT100M_CONFIG={};');
      }
    }
    res.writeHead(200, { 'Content-Type': types[extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    res.end(await readFile(file));
  } catch { res.writeHead(404); res.end('Not found'); }
}).listen(port, '127.0.0.1', () => console.log(`PROJECT 100M: http://localhost:${port}`));
