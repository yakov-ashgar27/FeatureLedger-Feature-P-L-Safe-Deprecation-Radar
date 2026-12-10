// Builds one dashboard as a static, self-contained demo:
//   node build.mjs <appDir> <outDir> <title>
// JS/TSX -> esbuild bundle (React from /opt/npm-tools), CSS -> Tailwind v4 compile
// with class candidates scanned from the sources.
const NM0 = process.env.DEMO_NODE_MODULES || "/opt/npm-tools/node_modules";
const { build } = await import(NM0 + "/esbuild/lib/main.js");
const { compile } = await import(NM0 + "/tailwindcss/dist/lib.mjs");
import fs from "node:fs";
import path from "node:path";

const [appDir, outDir] = process.argv.slice(2).map((p) => path.resolve(p));
const NM = process.env.DEMO_NODE_MODULES || "/opt/npm-tools/node_modules";
const here = path.dirname(new URL(import.meta.url).pathname);
fs.mkdirSync(outDir, { recursive: true });
const cfgPath = path.join(appDir, "demo.config.json");
const cfg = fs.existsSync(cfgPath) ? JSON.parse(fs.readFileSync(cfgPath, "utf8")) : {};
const extraAlias = Object.fromEntries(Object.entries(cfg.alias ?? {}).map(([k, v]) => [k, path.resolve(appDir, v)]));

// ---- JS
await build({
  entryPoints: [path.join(appDir, cfg.entry ?? "src/main.tsx")],
  bundle: true,
  minify: true,
  format: "esm",
  target: "es2020",
  jsx: "automatic",
  outfile: path.join(outDir, "app.js"),
  nodePaths: [NM],
  alias: { "lucide-react": path.join(here, "lucide-shim.tsx"), ...extraAlias },
  define: { "process.env.NODE_ENV": '"production"', "import.meta.env.VITE_API_BASE": "undefined", "import.meta.env.VITE_WS_URL": "undefined" },
  loader: { ".css": "empty" },
  plugins: [{
    name: "paths",
    setup(b) {
      const paths = cfg.paths ?? {};
      if (!Object.keys(paths).length) return;
      b.onResolve({ filter: /^@\// }, async (args) => {
        const exact = paths[args.path];
        const target = exact ? path.resolve(appDir, exact) : path.resolve(appDir, paths["@"] ?? ".", args.path.slice(2));
        return b.resolve(target, { resolveDir: appDir, kind: args.kind });
      });
    },
  }],
  logLevel: "warning",
  legalComments: "none",
});

// ---- CSS
const files = [];
function walk(d) {
  for (const f of fs.readdirSync(d)) {
    const p = path.join(d, f);
    if (fs.statSync(p).isDirectory()) walk(p);
    else if (/\.(tsx?|html)$/.test(f)) files.push(p);
  }
}
for (const d of cfg.scan ?? ["src"]) walk(path.join(appDir, d));
if (fs.existsSync(path.join(appDir, "index.html"))) files.push(path.join(appDir, "index.html"));
const candidates = new Set();
for (const f of files) for (const tok of fs.readFileSync(f, "utf8").split(/[\s"'`{}()<>,;=]+/)) if (tok && tok.length < 120) candidates.add(tok);

const twRoot = path.join(NM, "tailwindcss") + "/";
const css = fs.readFileSync(path.join(appDir, "demo.css"), "utf8");
const compiler = await compile(css, {
  base: appDir,
  loadStylesheet: async (id) => {
    const p = id === "tailwindcss" ? twRoot + "index.css" : twRoot + id.replace(/^tailwindcss\//, "");
    return { path: p, base: twRoot, content: fs.readFileSync(p, "utf8") };
  },
});
fs.writeFileSync(path.join(outDir, "app.css"), compiler.build([...candidates]));
console.log("built", outDir, fs.statSync(path.join(outDir, "app.js")).size, "bytes js");
