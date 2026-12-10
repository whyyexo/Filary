import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createServer } from 'node:net';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { once } from 'node:events';

// Production-build smoke checks, strictly bound to loopback with beta closed.
const socket = createServer();
socket.listen(0, '127.0.0.1');
await once(socket, 'listening');
const port = socket.address().port;
await new Promise(resolve => socket.close(resolve));
const folder = await mkdtemp(join(tmpdir(), 'filary-http-security-'));
const child = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start', '--hostname', '127.0.0.1', '--port', String(port)], {
  env: { ...process.env, HELIOS_BETA_LOCKED: '1', HELIOS_WEB_LOCAL_STORE: join(folder, 'events.jsonl') },
  stdio: ['ignore', 'pipe', 'pipe'],
});
let logs = '';
child.stdout.on('data', data => { logs = (logs + data).slice(-4000); });
child.stderr.on('data', data => { logs = (logs + data).slice(-4000); });
const exited = once(child, 'exit');
const base = `http://127.0.0.1:${port}`;
try {
  let ready = false;
  for (let i = 0; i < 60; i++) {
    try { ready = (await fetch(base, { signal: AbortSignal.timeout(500) })).ok; } catch {}
    if (ready) break;
    if (child.exitCode !== null) break;
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  assert.ok(ready, `Production server failed to start: ${logs}`);
  const home = await fetch(base);
  assert.equal(home.headers.get('x-frame-options'), 'DENY');
  assert.equal(home.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(home.headers.get('strict-transport-security'), 'max-age=31536000');
  assert.match(home.headers.get('content-security-policy'), /form-action 'self'/);
  const admin = await fetch(`${base}/api/helios/admin`, { headers: { cookie: `kivo_session=${encodeURIComponent(JSON.stringify({ appRole: 'admin' }))}` } });
  assert.equal(admin.status, 401);
  assert.match(admin.headers.get('cache-control'), /no-store/);
  const post = (path, value, extra = {}) => fetch(base + path, { method: 'POST', headers: { 'content-type': 'application/json', ...extra }, body: JSON.stringify(value) });
  assert.equal((await post('/api/helios/ingest', null)).status, 400);
  assert.equal((await post('/api/helios/ingest', { huge: 'x'.repeat(70_000) })).status, 413);
  assert.equal((await post('/api/helios/ingest', {}, { origin: 'https://attacker.example' })).status, 403);
  assert.equal((await post('/v1/auth', {})).status, 403);
  assert.equal((await post('/v1/auth/lookup', {})).status, 410);
  console.log('PASS production HTTP: security headers, forged admin rejection, invalid/oversized JSON, origin guard, beta lock, no account enumeration');
} finally {
  child.kill('SIGTERM');
  await exited;
  await rm(folder, { recursive: true, force: true });
}
