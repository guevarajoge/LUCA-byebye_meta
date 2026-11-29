const http = require('http');
const path = require('path');
const fs = require('fs');

// Only serve the files used by the visualization.
const publicFiles = new Map([
  ['/', ['index.html', 'text/html']],
  ['/index.html', ['index.html', 'text/html']],
  ['/entry-sketch.js', ['entry-sketch.js', 'text/javascript']],
  ['/leaving-together.html', ['leaving-together.html', 'text/html']],
  ['/leaving-together.css', ['leaving-together.css', 'text/css']],
  ['/leaving-together.js', ['leaving-together.js', 'text/javascript']],
  ['/if-we-left-together.html', ['if-we-left-together.html', 'text/html']],
  ['/resonance.js', ['resonance.js', 'text/javascript']],
  ['/experimental.html', ['experimental.html', 'text/html']],
  ['/experimental.js', ['experimental.js', 'text/javascript']],
  ['/leaving-meta.html', ['leaving-meta.html', 'text/html']],
  ['/survey.html', ['survey.html', 'text/html']],
  ['/style.css', ['style.css', 'text/css']],
  ['/sketch.js', ['sketch.js', 'text/javascript']],
  ['/audience-share-counts.json', ['audience-share-counts.json', 'application/json']]
]);

// The experimental/ folder is served as a whole, so new sketch files need no entry here.
// The raw survey exports live in the project root and stay unreachable.
const sketchDir = path.join(__dirname, 'experimental');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml' };
const PORT = Number(process.env.PORT) || 8080; // PORT=8081 node serve.js runs a second copy alongside

// Live reload for experimental/: pages there get a tiny script that reloads them when a file in the folder changes.
const listeners = new Set();
const reloadScript = `<script>new EventSource('/__reload').onmessage = () => location.reload();</script>`;
let reloadTimer;
fs.watch(sketchDir, () => {
  clearTimeout(reloadTimer);
  reloadTimer = setTimeout(() => listeners.forEach((res) => res.write('data: reload\n\n')), 80);
});

function sketchEntry(url) {
  if (!url.startsWith('/experimental/')) return null;
  let file = path.normalize(path.join(__dirname, decodeURIComponent(url)));
  if (url.endsWith('/')) file = path.join(file, 'index.html');
  if (!file.startsWith(sketchDir + path.sep)) return null;
  const type = types[path.extname(file)];
  return type ? [path.relative(__dirname, file), type, true] : null;
}

http.createServer((request, response) => {
  const url = request.url.split('?')[0];
  if (url === '/__reload') {
    response.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive' });
    response.write('\n');
    listeners.add(response);
    request.on('close', () => listeners.delete(response));
    return;
  }

  const entry = publicFiles.get(url) || sketchEntry(url);
  if (!entry) {
    response.writeHead(404).end('File not found');
    return;
  }

  const [filename, contentType, live] = entry;
  fs.readFile(path.join(__dirname, filename), (error, content) => {
    if (error) {
      response.writeHead(error.code === 'ENOENT' ? 404 : 500).end('Could not read the project file');
      return;
    }
    if (live && contentType === 'text/html') content = content.toString().replace('</body>', `${reloadScript}\n</body>`);
    response.writeHead(200, { 'Content-Type': `${contentType}; charset=utf-8`, 'Cache-Control': 'no-store' }).end(content);
  });
}).listen(PORT, 'localhost', () => {
  process.stdout.write(`Bye Bye Meta is running at http://localhost:${PORT} (live reload in /experimental/)\n`);
});
