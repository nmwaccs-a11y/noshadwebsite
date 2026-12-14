// Checks that every stack package resolves and that GSAP/ScrollTrigger/SplitText
// and Three.js actually work. Run with: npm run verify
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";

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
  const THREE = await import("three");
  const mesh = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1, 2),
    new THREE.MeshStandardMaterial(),
  );
  mesh.geometry.computeBoundingSphere();
  if (Math.abs(mesh.geometry.boundingSphere.radius - 1) > 1e-6) throw new Error("bad geometry");
  ok(`three r${THREE.REVISION} scene graph + geometry`);
} catch (e) {
  fail("three", e);
}

try {
  const fiber = await import("@react-three/fiber");
  for (const k of ["Canvas", "useFrame", "useThree"])
    if (!fiber[k]) throw new Error(`${k} missing`);
  ok("@react-three/fiber exports Canvas/useFrame/useThree");
} catch (e) {
  fail("@react-three/fiber", e);
}

console.log(failed ? `\n${failed} check(s) failed.` : "\nAll checks passed.");
process.exit(failed ? 1 : 0);
