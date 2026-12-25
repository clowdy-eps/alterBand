const http = require("http");
const fs = require("fs");
const path = require("path");

const contentTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
};

http.createServer((request, response) => {
  let filePath = path.join(process.cwd(), decodeURIComponent(request.url.split("?")[0]));
  if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
    filePath = path.join(filePath, "index.html");
  }

  fs.readFile(filePath, (error, data) => {
    if (error) {
      response.statusCode = 404;
      response.end("Not found");
      return;
    }

    response.setHeader("Content-Type", contentTypes[path.extname(filePath)] || "application/octet-stream");
    response.end(data);
  });
}).listen(Number(process.env.CODEX_STATIC_PORT || 4173), "127.0.0.1", () => {
  console.log(`http://127.0.0.1:${process.env.CODEX_STATIC_PORT || 4173}`);
});
