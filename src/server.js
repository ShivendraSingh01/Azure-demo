import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = fileURLToPath(new URL(".", import.meta.url));
const publicDir = normalize(join(__dirname, "..", "public"));
const port = Number(process.env.PORT || 3000);

const contentTypes = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".ico": "image/x-icon",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml"
};

function jsonResponse(res, statusCode, payload) {
  const body = JSON.stringify(payload, null, 2);
  res.writeHead(statusCode, {
    "Content-Type": contentTypes[".json"],
    "Cache-Control": "no-store"
  });
  res.end(body);
}

function getClientIp(req) {
  return (
    req.headers["x-forwarded-for"]?.split(",")[0]?.trim() ||
    req.socket.remoteAddress ||
    "unknown"
  );
}

async function serveStatic(req, res) {
  const requestUrl = new URL(req.url, `http://${req.headers.host}`);
  const pathname = requestUrl.pathname === "/" ? "/index.html" : requestUrl.pathname;
  const decodedPath = decodeURIComponent(pathname);
  const filePath = normalize(join(publicDir, decodedPath));

  if (!filePath.startsWith(publicDir)) {
    jsonResponse(res, 403, { error: "Forbidden" });
    return;
  }

  try {
    const file = await readFile(filePath);
    const type = contentTypes[extname(filePath)] || "application/octet-stream";
    res.writeHead(200, {
      "Content-Type": type,
      "Cache-Control": type.includes("html") ? "no-store" : "public, max-age=300"
    });
    res.end(file);
  } catch {
    const fallback = await readFile(join(publicDir, "index.html"));
    res.writeHead(200, {
      "Content-Type": contentTypes[".html"],
      "Cache-Control": "no-store"
    });
    res.end(fallback);
  }
}

const startedAt = new Date();

const server = createServer(async (req, res) => {
  if (req.url === "/health") {
    jsonResponse(res, 200, { status: "ok", uptimeSeconds: Math.round(process.uptime()) });
    return;
  }

  if (req.url === "/api/info") {
    jsonResponse(res, 200, {
      app: "Azure Container App Smoke Test",
      environment: process.env.NODE_ENV || "development",
      hostname: process.env.HOSTNAME || "local",
      nodeVersion: process.version,
      port,
      startedAt: startedAt.toISOString(),
      clientIp: getClientIp(req)
    });
    return;
  }

  await serveStatic(req, res);
});

server.listen(port, "0.0.0.0", () => {
  console.log(`Azure smoke-test app listening on http://localhost:${port}`);
});
