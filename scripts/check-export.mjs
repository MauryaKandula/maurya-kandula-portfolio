// Run against out/ after either Pages export. No deployment or DNS required.
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join, relative, sep } from "node:path";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
const site = new URL(process.argv[2] || "https://mauryakandula.github.io/maurya-kandula-portfolio");
const base = site.pathname.replace(/\/$/, "");
const root = site.origin + base;
const sitemap = readFileSync("out/sitemap.xml", "utf8");
assert(readFileSync("out/robots.txt", "utf8").includes(root + "/sitemap.xml"));
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
assert(urls.includes(root + "/work/xero/") && urls.includes(root + "/legal/"));
const failures = new Set();
const inventory = readFileSync("PROJECT_INVENTORY.md", "utf8").split("## B.")[1];
const excluded = [...inventory.matchAll(/^\| \*\*([^*]+)\*\*/gm)]
  .flatMap(([, name]) => name.split(" (")[0].split(" & ")).map(name => name.toLowerCase());
for (const url of urls) {
  assert(url.startsWith(root + "/"), url);
  const html = readFileSync(join("out", url.slice(root.length), "index.html"), "utf8");
  const policy = html.match(/<meta http-equiv="Content-Security-Policy" content="([^"]+)">/)?.[1];
  assert(policy && html.indexOf("Content-Security-Policy") < html.indexOf("<script"), "CSP must precede scripts");
  assert(!/script-src[^;]*(?:unsafe-inline|unsafe-eval)/.test(policy));
  for (const [, attrs, body] of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    if (!/\bsrc\s*=/.test(attrs) && body) assert(policy.includes(createHash("sha256").update(body).digest("base64")), "Missing script hash");
  }
  assert(!/<img[^>]+src="https?:\/\//.test(html), "Unexpected embedded remote artwork");
  for (const tag of ['rel="canonical" href="' + url + '"', 'property="og:url" content="' + url + '"',
    'property="og:image" content="' + root + '/og-image.png"']) {
    if (!html.includes(tag)) failures.add(url + " missing " + tag);
  }
  const segment = url.slice(root.length).split("/").filter(Boolean);
  if (segment[0] === "work") segment[1] = "$d$slug";
  const payload = "__next." + [...segment, "__PAGE__"].join(".") + ".txt";
  if (!existsSync(join("out", url.slice(root.length), payload))) failures.add("missing " + payload);
  for (const [, value] of html.matchAll(/(?:href|src)="(\/[^"]*)"/g)) {
    const path = decodeURIComponent(value.split(/[?#]/)[0]);
    const file = join("out", path.slice(base.length));
    if (!(path === base || path.startsWith(base + "/")) || !existsSync(file)) failures.add("unresolved " + value);
  }
}
for (const path of readdirSync("out", { recursive: true })) {
  if (/\.(?:map|env|pem|key)$/i.test(path)) failures.add("unexpected " + path);
  if (!/\.(?:html|js|txt|svg|pdf|json)$/i.test(path)) continue;
  const file = join("out", path);
  const contents = readFileSync(file, "utf8");
  const lower = contents.toLowerCase();
  if (excluded.some(name => lower.includes(name)))
    failures.add("review possible private name in " + path);
  if (/-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----|gh[pousr]_[A-Za-z0-9]{36}|github_pat_[a-zA-Z0-9_]{60}|AKIA[A-Z\d]{16}|AIza[0-9A-Za-z_-]{35}|[A-Z]:[\\/]+Users[\\/]|[A-Z]:[\\/]+Work[\\/]/i.test(contents))
    failures.add("review possible sensitive data in " + relative("out", file).split(sep).join("/"));
}
assert.equal(failures.size, 0, [...failures].join("\n"));
console.log("Verified", urls.length, "sitemap pages, metadata, links, assets and credential patterns at", root);
