const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 3000;
const DATA_FILE = path.join(__dirname, 'data.json');

http.createServer((req, res) => {
  // GET /data — load saved tasks
  if (req.method === 'GET' && req.url === '/data') {
    fs.readFile(DATA_FILE, 'utf8', (err, content) => {
      if (err) { res.writeHead(404); res.end('{}'); return; }
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(content);
    });

  // POST /data — save tasks to disk
  } else if (req.method === 'POST' && req.url === '/data') {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', () => {
      fs.writeFile(DATA_FILE, body, 'utf8', err => {
        res.writeHead(err ? 500 : 200);
        res.end(err ? 'Save failed' : 'OK');
      });
    });

  // Everything else — serve the app
  } else {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    fs.createReadStream(path.join(__dirname, 'index.html')).pipe(res);
  }

}).listen(PORT, () => {
  console.log(`CRM Kanban running at http://localhost:${PORT}`);
  console.log(`Data saved to: ${DATA_FILE}`);
});
