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
  ['/experimental.html', ['experimental.html', 'text/html']],
  ['/experimental.js', ['experimental.js', 'text/javascript']],
  ['/experimental/', ['experimental/index.html', 'text/html']],
  ['/experimental/index.html', ['experimental/index.html', 'text/html']],
  ['/experimental/sketch.css', ['experimental/sketch.css', 'text/css']],
  ['/experimental/weather.html', ['experimental/weather.html', 'text/html']],
  ['/experimental/weather.js', ['experimental/weather.js', 'text/javascript']],
  ['/experimental/resonance.html', ['experimental/resonance.html', 'text/html']],
  ['/experimental/resonance.js', ['experimental/resonance.js', 'text/javascript']],
  ['/experimental/network.html', ['experimental/network.html', 'text/html']],
  ['/experimental/network.js', ['experimental/network.js', 'text/javascript']],
  // Local only and gitignored: anonymised per-response channel links for the network sketch.
  ['/experimental/network-data.local.js', ['experimental/network-data.local.js', 'text/javascript']],
  ['/leaving-meta.html', ['leaving-meta.html', 'text/html']],
  ['/survey.html', ['survey.html', 'text/html']],
  ['/style.css', ['style.css', 'text/css']],
  ['/sketch.js', ['sketch.js', 'text/javascript']],
  ['/audience-share-counts.json', ['audience-share-counts.json', 'application/json']]
]);

http.createServer((request, response) => {
  const entry = publicFiles.get(request.url.split('?')[0]);
  if (!entry) {
    response.writeHead(404).end('File not found');
    return;
  }

  const [filename, contentType] = entry;
  fs.readFile(path.join(__dirname, filename), (error, content) => {
    if (error) {
      response.writeHead(500).end('Could not read the project file');
      return;
    }
    response.writeHead(200, { 'Content-Type': `${contentType}; charset=utf-8` }).end(content);
  });
}).listen(8080, 'localhost', () => {
  process.stdout.write('Bye Bye Meta is running at http://localhost:8080\n');
});
