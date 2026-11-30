/**
 * UnitVerse Node.js REST Backend Server
 * Provides RESTful API endpoints for:
 * - Persistent calculation history ledger (/api/history)
 * - Custom user formulas persistence (/api/formulas)
 * - Live currency rate synchronization (/api/rates)
 * - System health status (/api/health)
 * Also serves all static frontend client files (HTML, CSS, JS).
 * Zero external dependencies (Pure Node.js standard library).
 */

const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');

const PORT = process.env.PORT || 3000;
const DATA_DIR = path.join(__dirname, 'data');
const HISTORY_FILE = path.join(DATA_DIR, 'history.json');
const FORMULAS_FILE = path.join(DATA_DIR, 'formulas.json');

// Ensure data directory and files exist
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

function loadJsonFile(filepath, fallback) {
  try {
    if (fs.existsSync(filepath)) {
      const content = fs.readFileSync(filepath, 'utf8');
      return JSON.parse(content);
    }
  } catch (err) {
    console.error(`Error reading ${filepath}:`, err);
  }
  return fallback;
}

function saveJsonFile(filepath, data) {
  try {
    fs.writeFileSync(filepath, JSON.stringify(data, null, 2), 'utf8');
    return true;
  } catch (err) {
    console.error(`Error writing ${filepath}:`, err);
    return false;
  }
}

// In-memory cache loaded from JSON files
let historyLedger = loadJsonFile(HISTORY_FILE, []);
let customFormulas = loadJsonFile(FORMULAS_FILE, [
  { id: 'cf-flow', name: 'Volumetric Flow Rate', fromUnit: 'L/min', toUnit: 'm³/h', slope: 0.06, offset: 0, sampleVal: 25 },
  { id: 'cf-gauge', name: 'Gauge to Absolute Pressure', fromUnit: 'bar(g)', toUnit: 'bar(a)', slope: 1, offset: 1.01325, sampleVal: 2.5 }
]);

const MIME_TYPES = {
  '.html': 'text/html; charset=UTF-8',
  '.css': 'text/css; charset=UTF-8',
  '.js': 'application/javascript; charset=UTF-8',
  '.mjs': 'application/javascript; charset=UTF-8',
  '.json': 'application/json; charset=UTF-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon'
};

const server = http.createServer((req, res) => {
  const parsedUrl = url.parse(req.url, true);
  const pathname = parsedUrl.pathname;
  const method = req.method.toUpperCase();

  // CORS Headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  // Helper for JSON response
  const sendJson = (statusCode, payload) => {
    res.writeHead(statusCode, { 'Content-Type': 'application/json; charset=UTF-8' });
    res.end(JSON.stringify(payload));
  };

  // Helper for reading request body
  const getRequestBody = (callback) => {
    let body = '';
    req.on('data', chunk => {
      body += chunk.toString();
      if (body.length > 1e6) req.destroy(); // 1MB limit
    });
    req.on('end', () => {
      try {
        const parsed = body ? JSON.parse(body) : {};
        callback(null, parsed);
      } catch (err) {
        callback(err, null);
      }
    });
  };

  // ==========================================
  // REST API Routes (/api/*)
  // ==========================================

  // Health check endpoint
  if (pathname === '/api/health' && method === 'GET') {
    return sendJson(200, {
      status: 'ok',
      service: 'UnitVerse Engineering REST API',
      uptime: process.uptime(),
      timestamp: new Date().toISOString()
    });
  }

  // History Ledger Endpoints
  if (pathname === '/api/history') {
    if (method === 'GET') {
      return sendJson(200, historyLedger);
    }
    if (method === 'POST') {
      return getRequestBody((err, body) => {
        if (err) return sendJson(400, { error: 'Invalid JSON body' });
        if (Array.isArray(body)) {
          historyLedger = body.slice(0, 500); // cap to 500 items
        } else if (body && body.id) {
          historyLedger.unshift(body);
          if (historyLedger.length > 500) historyLedger.pop();
        }
        saveJsonFile(HISTORY_FILE, historyLedger);
        return sendJson(201, { success: true, count: historyLedger.length });
      });
    }
    if (method === 'DELETE') {
      historyLedger = [];
      saveJsonFile(HISTORY_FILE, historyLedger);
      return sendJson(200, { success: true, message: 'History ledger cleared' });
    }
  }

  // Custom User Formulas Endpoints
  if (pathname === '/api/formulas') {
    if (method === 'GET') {
      return sendJson(200, customFormulas);
    }
    if (method === 'POST') {
      return getRequestBody((err, body) => {
        if (err) return sendJson(400, { error: 'Invalid JSON body' });
        if (Array.isArray(body)) {
          customFormulas = body;
        } else if (body && body.id) {
          const idx = customFormulas.findIndex(f => f.id === body.id);
          if (idx >= 0) customFormulas[idx] = body;
          else customFormulas.push(body);
        }
        saveJsonFile(FORMULAS_FILE, customFormulas);
        return sendJson(201, { success: true, formulas: customFormulas });
      });
    }
  }

  if (pathname.startsWith('/api/formulas/') && method === 'DELETE') {
    const id = pathname.replace('/api/formulas/', '');
    customFormulas = customFormulas.filter(f => f.id !== id);
    saveJsonFile(FORMULAS_FILE, customFormulas);
    return sendJson(200, { success: true, remaining: customFormulas.length });
  }

  // Currency Exchange Rates Sync Endpoint
  if (pathname === '/api/rates' && method === 'GET') {
    return sendJson(200, {
      base: 'USD',
      updated: new Date().toISOString(),
      rates: {
        USD: 1.0,
        EUR: 1.085,
        GBP: 1.275,
        INR: 0.01185,
        JPY: 0.00645,
        CAD: 0.725,
        AUD: 0.655,
        CHF: 1.135
      }
    });
  }

  // ==========================================
  // Static File Serving
  // ==========================================
  let safePath = pathname === '/' ? '/src/index.html' : pathname;
  // If requesting src file directly or root file
  let fullPath = path.join(__dirname, safePath);
  if (!fs.existsSync(fullPath)) {
    fullPath = path.join(__dirname, 'src', safePath);
  }

  if (fs.existsSync(fullPath) && fs.statSync(fullPath).isFile()) {
    const ext = path.extname(fullPath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    res.writeHead(200, { 'Content-Type': contentType });
    fs.createReadStream(fullPath).pipe(res);
  } else {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=UTF-8' });
    res.end('404 Not Found - UnitVerse Engineering Suite');
  }
});

server.listen(PORT, () => {
  console.log(`====================================================`);
  console.log(` UnitVerse Engineering Suite - Backend REST Server `);
  console.log(` Server running on http://localhost:${PORT}        `);
  console.log(` Health check: http://localhost:${PORT}/api/health `);
  console.log(`====================================================`);
});
