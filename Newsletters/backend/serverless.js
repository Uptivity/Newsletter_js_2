import { buildRoutes } from './routes.js';

const routes = [];

const adapter = {
  get: (path, handler) => routes.push({ method: 'GET', path, handler }),
  post: (path, handler) => routes.push({ method: 'POST', path, handler }),
  put: (path, handler) => routes.push({ method: 'PUT', path, handler }),
  del: (path, handler) => routes.push({ method: 'DELETE', path, handler }),
  send: (res, status, data) => {
    res.statusCode = status;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify(data));
  },
};

buildRoutes(adapter);

function parseBody(req) {
  return new Promise((resolve) => {
    const chunks = [];
    req.on('data', (c) => chunks.push(c));
    req.on('end', () => {
      const raw = Buffer.concat(chunks).toString('utf8');
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        resolve({});
      }
    });
  });
}

function matchRoute(method, url) {
  const clean = url.split('?')[0];
  for (const r of routes) {
    if (r.method !== method) continue;
    const params = {};
    const rSeg = r.path.split('/').filter(Boolean);
    const uSeg = clean.split('/').filter(Boolean);
    if (rSeg.length !== uSeg.length) continue;
    let ok = true;
    for (let i = 0; i < rSeg.length; i++) {
      if (rSeg[i].startsWith(':')) {
        params[rSeg[i].slice(1)] = decodeURIComponent(uSeg[i]);
      } else if (rSeg[i] !== uSeg[i]) {
        ok = false;
        break;
      }
    }
    if (ok) return { handler: r.handler, params };
  }
  return null;
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') {
    res.statusCode = 200;
    return res.end();
  }
  const route = matchRoute(req.method, req.url);
  if (!route) {
    res.statusCode = 404;
    return res.end('Not found');
  }
  req.params = route.params || {};
  req.body = await parseBody(req);
  try {
    await route.handler(req, res);
  } catch (e) {
    console.error(e);
    res.statusCode = 500;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: 'Internal Server Error', message: String(e) }));
  }
}

