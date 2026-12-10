// Фишурдани файлҳои матнӣ (gzip) ва кэши браузер — сайт дар интернети суст зудтар бор мешавад.
// Файлҳои версиядор (?v=…, ки asset() месозад) як сол кэш мешаванд; дигарон ҳар бор бо ETag санҷида мешаванд.
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";

const TEXT = /\.(js|mjs|css|html|svg|json|txt|map)$/i;
const MAX = 8 * 1024 * 1024;
const cache = new Map(); // файл → { mtime, size, gz }

function packed(file, st) {
  const hit = cache.get(file);
  if (hit && hit.mtime === st.mtimeMs && hit.size === st.size) return hit.gz;
  const gz = zlib.gzipSync(fs.readFileSync(file), { level: 6 });
  cache.set(file, { mtime: st.mtimeMs, size: st.size, gz });
  return gz;
}

/** Файлро фиристодан: агар браузер gzip қабул кунад ва файл матнӣ бошад — фишурда. Бозгашт: true агар фиристода шуд. */
export function sendGz(req, res, file, { immutable = false } = {}) {
  let st;
  try { st = fs.statSync(file); } catch { return false; }
  if (!st.isFile() || st.size > MAX || !TEXT.test(file)) return false;
  if (!/\bgzip\b/.test(req.headers["accept-encoding"] || "")) return false;
  const etag = `W/"gz-${st.size.toString(16)}-${Math.floor(st.mtimeMs).toString(16)}"`;
  res.setHeader("Vary", "Accept-Encoding");
  res.setHeader("ETag", etag);
  res.setHeader("Last-Modified", st.mtime.toUTCString());
  res.setHeader("Cache-Control", immutable ? "public, max-age=31536000, immutable" : "public, max-age=0");
  res.type(path.extname(file));
  if (req.headers["if-none-match"] === etag) { res.status(304).end(); return true; }
  const gz = packed(file, st);
  res.setHeader("Content-Encoding", "gzip");
  res.setHeader("Content-Length", gz.length);
  if (req.method === "HEAD") res.end(); else res.end(gz);
  return true;
}

/** Middleware барои /static: файлҳои матнӣ — фишурда; дигарон — ба express.static */
export function gzipStatic(root) {
  const base = path.resolve(root) + path.sep;
  return (req, res, next) => {
    if (req.method !== "GET" && req.method !== "HEAD") return next();
    let rel;
    try { rel = decodeURIComponent(req.path); } catch { return next(); }
    const file = path.resolve(base, "." + rel);
    if (!file.startsWith(base)) return next();
    if (!sendGz(req, res, file, { immutable: "v" in req.query })) next();
  };
}
