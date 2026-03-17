const { app, BrowserWindow, Menu } = require('electron');
const http = require('http');
const fs   = require('fs');
const path = require('path');

const PORT = 3001;
// In the packaged app, __dirname is inside the read-only .asar bundle.
// Use the writable userData directory instead.
const DATA_FILE = app.isPackaged
  ? path.join(app.getPath('userData'), 'data.json')
  : path.join(__dirname, 'data.json');

// ── Embedded HTTP server (same logic as server.js) ──
const server = http.createServer((req, res) => {
  if (req.method === 'GET' && req.url === '/data') {
    fs.readFile(DATA_FILE, 'utf8', (err, content) => {
      if (err) { res.writeHead(404); res.end('{}'); return; }
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(content);
    });

  } else if (req.method === 'POST' && req.url === '/data') {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', () => {
      fs.writeFile(DATA_FILE, body, 'utf8', err => {
        res.writeHead(err ? 500 : 200);
        res.end(err ? 'Save failed' : 'OK');
      });
    });

  } else {
    fs.readFile(path.join(app.getAppPath(), 'index.html'), (err, data) => {
      if (err) { res.writeHead(500); res.end('Error loading app'); return; }
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(data);
    });
  }
});

// ── Create the window ──
function createWindow() {
  const win = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 900,
    minHeight: 600,
    titleBarStyle: 'hiddenInset',  // native Mac traffic lights, no title bar
    title: 'CRM Board',
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
    },
  });

  win.loadURL(`http://localhost:${PORT}`);
  Menu.setApplicationMenu(null);
}

app.whenReady().then(() => {
  server.listen(PORT, '127.0.0.1', createWindow);

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  server.close();
  if (process.platform !== 'darwin') app.quit();
});
