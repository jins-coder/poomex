const http = require('http');
const fs = require('fs');
const path = require('path');
const db = require('./db/database');

const PORT = 5432;
const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.vel': 'text/plain; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.eot': 'application/vnd.ms-fontobject'
};

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => {
      body += chunk.toString();
      if (body.length > 2 * 1024 * 1024) { // 2MB limit
        reject(new Error('Payload too large'));
      }
    });
    req.on('end', () => {
      try {
        const json = body ? JSON.parse(body) : {};
        resolve(json);
      } catch (e) {
        resolve({});
      }
    });
    req.on('error', reject);
  });
}

const server = http.createServer(async (req, res) => {
  const parsedUrl = new URL(req.url, `http://${req.headers.host || '127.0.0.1:5432'}`);
  const pathname = parsedUrl.pathname;
  const method = req.method.toUpperCase();

  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  // ── REST API ROUTES ──
  if (pathname.startsWith('/api/')) {
    res.setHeader('Content-Type', 'application/json');

    try {
      if (pathname === '/api/state' && method === 'GET') {
        const state = db.getFullState();
        res.writeHead(200);
        res.end(JSON.stringify({ success: true, state }));
        return;
      }

      // ── STYLES CRUD ──
      if (pathname === '/api/styles' && method === 'POST') {
        const body = await readJsonBody(req);
        const state = db.addStyle(body);
        res.writeHead(200);
        res.end(JSON.stringify({ success: true, message: 'Style created successfully', state }));
        return;
      }
      if (pathname.startsWith('/api/styles/') && method === 'PUT') {
        const code = decodeURIComponent(pathname.split('/')[3]);
        const body = await readJsonBody(req);
        const state = db.updateStyle(code, body);
        res.writeHead(200);
        res.end(JSON.stringify({ success: true, message: `Style ${code} updated`, state }));
        return;
      }
      if (pathname.startsWith('/api/styles/') && method === 'DELETE') {
        const code = decodeURIComponent(pathname.split('/')[3]);
        const state = db.deleteStyle(code);
        res.writeHead(200);
        res.end(JSON.stringify({ success: true, message: `Style ${code} deleted`, state }));
        return;
      }

      // ── FABRIC ROLLS CRUD ──
      if (pathname === '/api/fabric/inward' && method === 'POST') {
        const body = await readJsonBody(req);
        const state = db.inwardFabricRoll(body);
        res.writeHead(200);
        res.end(JSON.stringify({ success: true, message: 'Fabric roll inwarded successfully', state }));
        return;
      }
      if (pathname.startsWith('/api/fabric/') && method === 'PUT') {
        const id = decodeURIComponent(pathname.split('/')[3]);
        const body = await readJsonBody(req);
        const state = db.updateFabricRoll(id, body);
        res.writeHead(200);
        res.end(JSON.stringify({ success: true, message: `Fabric roll ${id} updated`, state }));
        return;
      }
      if (pathname.startsWith('/api/fabric/') && method === 'DELETE') {
        const id = decodeURIComponent(pathname.split('/')[3]);
        const state = db.deleteFabricRoll(id);
        res.writeHead(200);
        res.end(JSON.stringify({ success: true, message: `Fabric roll ${id} deleted`, state }));
        return;
      }

      // ── TRIMS CRUD ──
      if (pathname === '/api/trims' && method === 'POST') {
        const body = await readJsonBody(req);
        const state = db.addTrim(body);
        res.writeHead(200);
        res.end(JSON.stringify({ success: true, message: 'Trim item created successfully', state }));
        return;
      }
      if (pathname.startsWith('/api/trims/') && method === 'PUT') {
        const code = decodeURIComponent(pathname.split('/')[3]);
        const body = await readJsonBody(req);
        const state = db.updateTrim(code, body);
        res.writeHead(200);
        res.end(JSON.stringify({ success: true, message: `Trim item ${code} updated`, state }));
        return;
      }
      if (pathname.startsWith('/api/trims/') && method === 'DELETE') {
        const code = decodeURIComponent(pathname.split('/')[3]);
        const state = db.deleteTrim(code);
        res.writeHead(200);
        res.end(JSON.stringify({ success: true, message: `Trim item ${code} deleted`, state }));
        return;
      }

      // ── CUTTING & BUNDLES ──
      if (pathname === '/api/cutting/execute' && method === 'POST') {
        const body = await readJsonBody(req);
        const state = db.executeCuttingLay(body);
        res.writeHead(200);
        res.end(JSON.stringify({ success: true, message: 'Cutting lay executed and bundles generated', state }));
        return;
      }

      if (pathname.startsWith('/api/bundles/') && pathname.endsWith('/stage') && method === 'POST') {
        const parts = pathname.split('/');
        const bundleId = decodeURIComponent(parts[3]);
        const state = db.advanceBundleStage(bundleId);
        res.writeHead(200);
        res.end(JSON.stringify({ success: true, message: `Bundle ${bundleId} stage advanced`, state }));
        return;
      }
      if (pathname.startsWith('/api/bundles/') && method === 'DELETE') {
        const id = decodeURIComponent(pathname.split('/')[3]);
        const state = db.deleteBundle(id);
        res.writeHead(200);
        res.end(JSON.stringify({ success: true, message: `Bundle ${id} deleted`, state }));
        return;
      }

      // ── SEWING LINES ──
      if (pathname === '/api/sewing/andon' && method === 'POST') {
        const body = await readJsonBody(req);
        const state = db.setAndonStatus(body.lineId, body.andon);
        res.writeHead(200);
        res.end(JSON.stringify({ success: true, message: 'Andon status updated', state }));
        return;
      }
      if (pathname.startsWith('/api/sewing/') && method === 'PUT') {
        const id = decodeURIComponent(pathname.split('/')[3]);
        const body = await readJsonBody(req);
        const state = db.updateSewingLine(id, body);
        res.writeHead(200);
        res.end(JSON.stringify({ success: true, message: `Sewing line ${id} updated`, state }));
        return;
      }

      // ── JOB WORK ──
      if (pathname.startsWith('/api/jobwork/') && method === 'PUT') {
        const dcNo = decodeURIComponent(pathname.split('/')[3]);
        const body = await readJsonBody(req);
        const state = db.updateJobWork(dcNo, body);
        res.writeHead(200);
        res.end(JSON.stringify({ success: true, message: `Job work challan ${dcNo} updated`, state }));
        return;
      }
      if (pathname.startsWith('/api/jobwork/') && method === 'DELETE') {
        const dcNo = decodeURIComponent(pathname.split('/')[3]);
        const state = db.deleteJobWork(dcNo);
        res.writeHead(200);
        res.end(JSON.stringify({ success: true, message: `Job work challan ${dcNo} deleted`, state }));
        return;
      }

      // ── PACKING CARTONS ──
      if (pathname === '/api/cartons/pack' && method === 'POST') {
        const body = await readJsonBody(req);
        const state = db.packCarton(body);
        res.writeHead(200);
        res.end(JSON.stringify({ success: true, message: 'Carton packed and GS1 barcode generated', state }));
        return;
      }
      if (pathname.startsWith('/api/cartons/') && method === 'PUT') {
        const cartonNo = decodeURIComponent(pathname.split('/')[3]);
        const body = await readJsonBody(req);
        const state = db.updateCarton(cartonNo, body);
        res.writeHead(200);
        res.end(JSON.stringify({ success: true, message: `Carton ${cartonNo} updated`, state }));
        return;
      }
      if (pathname.startsWith('/api/cartons/') && method === 'DELETE') {
        const cartonNo = decodeURIComponent(pathname.split('/')[3]);
        const state = db.deleteCarton(cartonNo);
        res.writeHead(200);
        res.end(JSON.stringify({ success: true, message: `Carton ${cartonNo} deleted`, state }));
        return;
      }

      // ── QC INSPECTIONS ──
      if (pathname === '/api/qc/inspect' && method === 'POST') {
        const body = await readJsonBody(req);
        const state = db.recordQCInspection(body);
        res.writeHead(200);
        res.end(JSON.stringify({ success: true, message: 'QC inspection report recorded', state }));
        return;
      }
      if (pathname.startsWith('/api/qc/') && method === 'DELETE') {
        const id = decodeURIComponent(pathname.split('/')[3]);
        const state = db.deleteQCInspection(Number(id));
        res.writeHead(200);
        res.end(JSON.stringify({ success: true, message: `QC Inspection ${id} deleted`, state }));
        return;
      }

      // ── DISPATCH & INVOICES ──
      if (pathname === '/api/dispatch/invoice' && method === 'POST') {
        const body = await readJsonBody(req);
        const state = db.generateInvoice(body);
        res.writeHead(200);
        res.end(JSON.stringify({ success: true, message: 'GST Commercial Invoice and E-Way bill created', state }));
        return;
      }
      if (pathname.startsWith('/api/dispatch/') && method === 'DELETE') {
        const invoiceNo = decodeURIComponent(pathname.split('/')[3]);
        const state = db.deleteInvoice(invoiceNo);
        res.writeHead(200);
        res.end(JSON.stringify({ success: true, message: `Invoice ${invoiceNo} deleted`, state }));
        return;
      }

      // ── RESET SEED ──
      if (pathname === '/api/reset-seed' && method === 'POST') {
        const state = db.resetDatabase();
        res.writeHead(200);
        res.end(JSON.stringify({ success: true, message: 'Database reset to baseline dataset', state }));
        return;
      }

      res.writeHead(404);
      res.end(JSON.stringify({ error: 'Endpoint Not Found' }));
      return;
    } catch (err) {
      console.error('[API Error]', err);
      res.writeHead(500);
      res.end(JSON.stringify({ error: err.message }));
      return;
    }
  }

  // ── STATIC ASSET SERVING ──
  let reqPath = pathname;
  if (reqPath === '/' || reqPath === '') reqPath = '/index.html';
  
  const filePath = path.join(__dirname, reqPath);
  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';

  fs.readFile(filePath, (err, content) => {
    if (err) {
      if (err.code === 'ENOENT') {
        res.writeHead(404, { 'Content-Type': 'text/plain' });
        res.end('404 Not Found');
      } else {
        res.writeHead(500, { 'Content-Type': 'text/plain' });
        res.end('Server Error: ' + err.code);
      }
    } else {
      let finalContent = content;
      if (reqPath === '/index.html') {
        // Automatically inject fresh epoch timestamp on every page request
        const timestamp = Date.now();
        let htmlStr = content.toString('utf8');
        htmlStr = htmlStr.replace(/(\.js\?v=[^"'>]+|\.js\?t=[^"'>]+|\.js)(["'>])/g, (m, p1, p2) => {
          const basePath = p1.split('?')[0];
          return `${basePath}?t=${timestamp}${p2}`;
        });
        finalContent = Buffer.from(htmlStr, 'utf8');
      }

      res.writeHead(200, { 
        'Content-Type': contentType,
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        'Pragma': 'no-cache',
        'Expires': '0'
      });
      res.end(finalContent);
    }
  });
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`POOMEX Garment ERP Server live at http://127.0.0.1:${PORT}`);
});
