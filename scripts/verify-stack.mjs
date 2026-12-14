// Verify installed packages, animation utilities and responsive photos.
import { createRequire } from "node:module";
import { accessSync, readFileSync } from "node:fs";

const require = createRequire(import.meta.url);
const pkg = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
const names = [...Object.keys(pkg.dependencies), ...Object.keys(pkg.devDependencies)];

let failed = 0;
const ok = (msg) => console.log(`  ok   ${msg}`);
const fail = (msg, err) => {
  failed++;
  console.log(`  FAIL ${msg}${err ? ` — ${err.message ?? err}` : ""}`);
};

console.log(`node ${process.version}\n\nPackages:`);
for (const name of names) {
  try {
    const v = JSON.parse(
      readFileSync(require.resolve(`${name}/package.json`, { paths: [process.cwd()] }), "utf8"),
    ).version;
    ok(`${name.padEnd(32)} ${v}`);
  } catch {
    // Some packages do not export package.json; fall back to node_modules.
    try {
      const v = JSON.parse(readFileSync(`node_modules/${name}/package.json`, "utf8")).version;
      ok(`${name.padEnd(32)} ${v}`);
    } catch (e) {
      fail(name, e);
    }
  }
}

console.log("\nRuntime checks:");
try {
  const { gsap } = await import("gsap");
  const { ScrollTrigger } = await import("gsap/ScrollTrigger");
  const { SplitText } = await import("gsap/SplitText");
  gsap.registerPlugin(ScrollTrigger, SplitText);
  const target = { x: 0 };
  gsap.to(target, { x: 100, duration: 1, paused: true }).progress(1);
  if (target.x !== 100) throw new Error(`tween ended at ${target.x}`);
  if (typeof ScrollTrigger.create !== "function") throw new Error("ScrollTrigger.create missing");
  if (typeof SplitText.create !== "function") throw new Error("SplitText.create missing");
  ok(`gsap ${gsap.version} tween + ScrollTrigger + SplitText registered`);
} catch (e) {
  fail("gsap", e);
}

try {
  const { products } = JSON.parse(readFileSync("content/site-data.json", "utf8"));
  for (const { slug } of products) {
    for (const folder of ["576/", "1080/", "1536/", ""]) {
      accessSync(`public/copper/${folder}${slug}.webp`);
    }
  }
  ok("All catalogue images are available in four sizes");
} catch (e) {
  fail("Product images", e);
}

console.log(failed ? `\n${failed} check(s) failed.` : "\nAll checks passed.");
process.exit(failed ? 1 : 0);
