import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize, resolve } from "node:path";

const distDir = resolve(process.cwd(), "dist");
const port = Number(process.env.PORT) || 3000;
const host = "0.0.0.0";

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".ico": "image/x-icon",
  ".webmanifest": "application/manifest+json",
  ".txt": "text/plain; charset=utf-8",
  ".woff2": "font/woff2",
};

function safePath(urlPath) {
  const decoded = decodeURIComponent(urlPath.split("?")[0]);
  const normalized = normalize(decoded).replace(/^(\.\.[/\\])+/, "");
  return join(distDir, normalized);
}

async function sendFile(res, filePath, status = 200) {
  const data = await readFile(filePath);
  const ext = extname(filePath).toLowerCase();
  res.writeHead(status, {
    "Content-Type": mimeTypes[ext] || "application/octet-stream",
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "X-Frame-Options": "SAMEORIGIN",
    "Cache-Control": ext === ".html" ? "no-cache" : "public, max-age=31536000, immutable",
  });
  res.end(data);
}

const server = createServer(async (req, res) => {
  try {
    const urlPath = (req.url || "/").split("?")[0];
    const filePath = safePath(urlPath === "/" ? "/index.html" : urlPath);

    if (filePath.startsWith(distDir)) {
      try {
        const info = await stat(filePath);
        if (info.isFile()) {
          await sendFile(res, filePath);
          return;
        }
      } catch {
        // fall through to SPA fallback
      }
    }

    // SPA fallback: any non-asset route serves index.html
    await sendFile(res, join(distDir, "index.html"));
  } catch (error) {
    console.error("Request failed:", error);
    res.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Internal Server Error");
  }
});

server.listen(port, host, () => {
  console.log(`QuickLink server listening on http://${host}:${port}`);
});
