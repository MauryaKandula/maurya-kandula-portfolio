// Next 16.5 on Windows preserves backslashes in App Router segment names.
// Mirror only those payloads at the dotted paths requested by the client.
import { copyFileSync, readdirSync } from "node:fs";
import { join, sep } from "node:path";

if (process.env.STATIC_EXPORT === "true" && process.platform === "win32") {
  for (const path of readdirSync("out", { recursive: true })) {
    if (!path.endsWith(".txt")) continue;
    const parts = path.split(sep);
    const segment = parts.findIndex(part => part.startsWith("__next."));
    if (segment < 0 || segment === parts.length - 1) continue;
    const target = join("out", ...parts.slice(0, segment), parts.slice(segment).join("."));
    copyFileSync(join("out", path), target);
  }
}
