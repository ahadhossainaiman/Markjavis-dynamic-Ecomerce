// Windows-only build fix. @wix/astro-wix-hosting-adapter hands @astrojs/cloudflare an ABSOLUTE
// Windows path (D:\...\.wix\wrangler.json) as `configPath`; cloudflare resolves it with
// `new URL(configPath, root)`, which reads "D:" as a URL scheme, and the build stops with
// "The URL must be of scheme file". Returning the path relative to the project root resolves
// correctly on every OS. Re-run after any `npm install` (node_modules is never released).
import { readFileSync, writeFileSync } from "node:fs";
const f = "node_modules/@wix/astro-wix-hosting-adapter/build/backend-runtime/index.mjs";
const from = "\treturn configPath;";
const to = "\treturn \".wix/wrangler.json\";";
const src = readFileSync(f, "utf8");
if (src.includes(to)) console.log("already patched");
else if (src.split(from).length === 2) { writeFileSync(f, src.replace(from, to)); console.log("patched"); }
else { console.error("pattern not found (adapter changed); check ensureWranglerConfig"); process.exit(1); }
