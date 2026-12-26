// Zero-dependency preview server for the static export in out/.
// Usage: node scripts/serve.mjs [port] [directory]
import { createReadStream, existsSync, statSync } from "node:fs";
import { createServer } from "node:http";
import path from "node:path";

const port = Number(process.argv[2] || process.env.PORT || 3000);
const directory = path.resolve(process.argv[3] || "out");
const types = {
  ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8", ".xml": "application/xml; charset=utf-8",
  ".txt": "text/plain; charset=utf-8", ".webp": "image/webp", ".jpg": "image/jpeg",
  ".png": "image/png", ".svg": "image/svg+xml", ".ico": "image/x-icon",
  ".woff2": "font/woff2", ".woff": "font/woff",
};

if (!existsSync(directory)) {
  console.error(`Directory not found: ${directory}. Run \`npm run build\` first.`);
  process.exit(1);
}

createServer((request, response) => {
  const pathname = decodeURIComponent(new URL(request.url, "http://localhost").pathname);
  let target = path.join(directory, pathname);
  const securityHeaders = {
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "same-origin",
  };
  if (!target.startsWith(directory)) {
    response.writeHead(403, securityHeaders).end("Forbidden");
    return;
  }
  // Match the static hosts: /blog serves blog.html unless blog/index.html exists.
  const hasIndex = existsSync(target) && statSync(target).isDirectory() && existsSync(path.join(target, "index.html"));
  if (!hasIndex && !path.extname(target) && existsSync(`${target}.html`)) target = `${target}.html`;
  if (existsSync(target) && statSync(target).isDirectory()) target = path.join(target, "index.html");
  if (!existsSync(target)) {
    response.writeHead(404, { ...securityHeaders, "Content-Type": "text/plain; charset=utf-8" }).end("Not found");
    return;
  }
  response.writeHead(200, { ...securityHeaders, "Content-Type": types[path.extname(target)] || "application/octet-stream" });
  createReadStream(target).pipe(response);
}).listen(port, () => {
  console.log(`Previewing ${directory} at http://localhost:${port}`);
});
