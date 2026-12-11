import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createDatabase } from './db.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST_DIR = path.resolve(__dirname, '..', 'dist');
const PORT = Number(process.env.PORT || 3001);
const HOST = process.env.HOST || (process.env.PORT ? '0.0.0.0' : '127.0.0.1');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.json': 'application/json; charset=utf-8',
  '.ico': 'image/x-icon',
};

function sendJson(res, status, data) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, OPTIONS',
  });
  res.end(JSON.stringify(data));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 1_500_000) {
        reject(new Error('Payload too large'));
      }
    });
    req.on('end', () => {
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error('Invalid JSON body'));
      }
    });
    req.on('error', reject);
  });
}

function getBearerToken(req) {
  const header = req.headers.authorization || '';
  if (header.startsWith('Bearer ')) {
    return header.slice(7).trim();
  }
  return null;
}

const db = await createDatabase();

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);

    if (req.method === 'OPTIONS') {
      res.writeHead(204, {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
        'Access-Control-Allow-Methods': 'GET, POST, PUT, OPTIONS',
      });
      res.end();
      return;
    }

    // API ROUTES
    if (url.pathname === '/api/health' && req.method === 'GET') {
      return sendJson(res, 200, { ok: true, driver: db.driver });
    }

    if (url.pathname === '/api/auth/login' && req.method === 'POST') {
      const body = await readBody(req);
      const identifier = String(body.identifier || '').trim();
      if (!identifier || identifier.length < 2) {
        return sendJson(res, 400, {
          error: 'Please enter a valid email address or username.',
        });
      }
      const result = await db.loginOrCreate(identifier, body.displayName);
      return sendJson(res, 200, {
        driver: db.driver,
        user: result.user,
        state: result.state,
        isNew: result.isNew,
      });
    }

    if (url.pathname === '/api/auth/guest' && req.method === 'POST') {
      const result = await db.createGuest();
      return sendJson(res, 200, {
        driver: db.driver,
        user: result.user,
        state: result.state,
      });
    }

    if (url.pathname === '/api/sanctuary' && req.method === 'GET') {
      const token = getBearerToken(req);
      if (!token) return sendJson(res, 401, { error: 'Missing session token' });
      const user = await db.getUserByToken(token);
      if (!user) return sendJson(res, 401, { error: 'Session expired' });
      const state = await db.getSanctuary(user.id);
      const duas = await db.getDuasForHandle(user.handle);
      return sendJson(res, 200, {
        user,
        state,
        wateredCount: duas.wateredCount,
        recentDuas: duas.recentDuas,
        driver: db.driver,
      });
    }

    if (url.pathname === '/api/sanctuary' && req.method === 'PUT') {
      const token = getBearerToken(req);
      if (!token) return sendJson(res, 401, { error: 'Missing session token' });
      const user = await db.getUserByToken(token);
      if (!user) return sendJson(res, 401, { error: 'Session expired' });
      const body = await readBody(req);
      if (!body.state || typeof body.state !== 'object') {
        return sendJson(res, 400, { error: 'Missing sanctuary state' });
      }
      await db.saveSanctuary(user, body.state);
      return sendJson(res, 200, {
        ok: true,
        driver: db.driver,
        savedAt: new Date().toISOString(),
      });
    }

    if (url.pathname.startsWith('/api/public/seed/') && req.method === 'GET') {
      const handle = decodeURIComponent(
        url.pathname.replace('/api/public/seed/', '').trim()
      );
      if (!handle) return sendJson(res, 400, { error: 'Missing handle' });
      const summary = await db.getPublicSeed(handle);
      if (!summary) return sendJson(res, 404, { error: 'Seed card not found' });
      return sendJson(res, 200, { seed: summary, driver: db.driver });
    }

    // VIRAL PUBLIC ZERO-SIGNUP "SEND RAIN & SECRET DUA" ENDPOINT
    if (url.pathname.startsWith('/api/public/water/') && req.method === 'POST') {
      const handle = decodeURIComponent(
        url.pathname.replace('/api/public/water/', '').trim()
      );
      if (!handle) return sendJson(res, 400, { error: 'Missing handle' });
      const body = await readBody(req);
      const result = await db.addPublicDua(
        handle,
        body.senderName,
        body.message,
        body.isSecret !== false
      );
      return sendJson(res, 200, {
        ok: true,
        driver: db.driver,
        wateredCount: result.wateredCount,
        recentDuas: result.recentDuas,
      });
    }

    // REAL MULTI-USER CIRCLE SYNC ENDPOINTS
    if (url.pathname === '/api/circles/join' && req.method === 'POST') {
      const token = getBearerToken(req);
      if (!token) return sendJson(res, 401, { error: 'Missing session token' });
      const user = await db.getUserByToken(token);
      if (!user) return sendJson(res, 401, { error: 'Session expired' });
      const body = await readBody(req);
      const state = body.state || (await db.getSanctuary(user.id)) || {};
      const data = await db.syncCircleMember(
        user,
        body.code || state?.circle?.inviteCode || 'TREE-786',
        body.name || state?.circle?.name,
        state
      );
      return sendJson(res, 200, { ...data, driver: db.driver });
    }

    if (
      url.pathname.startsWith('/api/circles/') &&
      url.pathname.endsWith('/water') &&
      req.method === 'POST'
    ) {
      const code = decodeURIComponent(
        url.pathname.replace('/api/circles/', '').replace(/\/water$/, '').trim()
      );
      const body = await readBody(req);
      if (!body.targetUserId) {
        return sendJson(res, 400, { error: 'Missing targetUserId' });
      }
      const data = await db.waterCircleMember(code, body.targetUserId);
      return sendJson(res, 200, { ...data, driver: db.driver });
    }

    if (url.pathname.startsWith('/api/circles/') && req.method === 'GET') {
      const code = decodeURIComponent(
        url.pathname.replace('/api/circles/', '').trim()
      );
      if (!code) return sendJson(res, 400, { error: 'Missing circle code' });
      const data = await db.getCircle(code);
      return sendJson(res, 200, { ...data, driver: db.driver });
    }

    // PRODUCTION STATIC FRONTEND SERVING (when dist/ exists)
    if (fs.existsSync(DIST_DIR)) {
      const safePath = path.normalize(url.pathname).replace(/^(\.\.[/\\])+/, '');
      let target = path.join(DIST_DIR, safePath === '/' ? 'index.html' : safePath);
      if (!fs.existsSync(target) || fs.statSync(target).isDirectory()) {
        target = path.join(DIST_DIR, 'index.html');
      }
      const ext = path.extname(target);
      res.writeHead(200, {
        'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
      });
      fs.createReadStream(target).pipe(res);
      return;
    }

    sendJson(res, 404, { error: 'Not found' });
  } catch (err) {
    console.error('[DeedTree API Error]', err);
    sendJson(res, 500, { error: 'Internal server error' });
  }
});

server.listen(PORT, HOST, () => {
  console.log(
    `[DeedTree Server] Listening on http://${HOST}:${PORT} (DB driver: ${db.driver})`
  );
});
