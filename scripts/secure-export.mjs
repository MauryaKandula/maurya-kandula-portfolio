// GitHub Pages serves static files, so apply CSP before any resource in the HTML.
import { createHash } from "node:crypto";
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

if (process.env.STATIC_EXPORT === "true") {
  for (const name of readdirSync("out", { recursive: true }).filter(name => name.endsWith(".html"))) {
    const path = join("out", name);
    let html = readFileSync(path, "utf8");
    html = html.replace(/<meta http-equiv="Content-Security-Policy"[^>]*>/gi, "");
    const hashes = [...new Set([...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)]
      .filter(([, attrs, body]) => !/\bsrc\s*=/.test(attrs) && body)
      .map(([, , body]) => "'sha256-" + createHash("sha256").update(body).digest("base64") + "'"))];
    const policy = [
      "default-src 'self'", "base-uri 'none'", "object-src 'none'",
      "script-src 'self' " + hashes.join(" "), "script-src-attr 'none'",
      "style-src 'self' 'unsafe-inline'", "img-src 'self' data: blob:",
      "font-src 'self'", "connect-src 'self' https://api.github.com",
      "media-src 'self' blob:", "frame-src 'none'", "form-action 'none'"
    ].join("; ");
    html = html.replace("<head>", '<head><meta http-equiv="Content-Security-Policy" content="' + policy + '">');
    writeFileSync(path, html);
  }
}
