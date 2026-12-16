import { createHash } from "node:crypto";
import { existsSync, readFileSync, realpathSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

// jiti embeds semver 6.3.1 inside a minified Babel bundle. Use the fixed
// comparator scanner for GHSA-rfgr-cjwv-66j6 until jiti ships the backport.
const store = fileURLToPath(new URL("../node_modules/.pnpm/", import.meta.url));
const hash = data => createHash("sha256").update(data).digest("hex");
const path = "semver@7.8.6/node_modules/semver/internal/trim-comparator-whitespace.js";
const scanner = join(store, path);
const entries = [
  ["2.6.1", 'e.replace(a[p.COMPARATORTRIM],"$1$2$3")',
   "7524da681abe1c54c34391bf09c9d9266784f42e713a9d94b0c6509d85e9b892",
   "5d87aebe060309aa7e55fa3e4bc1c60cefccfe51be76cf5fb8d1068c0e13d6a0"],
  ["2.7.0", 'e.replace(o[l.COMPARATORTRIM],"$1$2$3")',
   "b3bc89a8dc40860fb6a7a78512bdfe5976c6253e6ded74b7d96ece803cac8701",
   "a63a91fa8a302c73b8b11114b1f74c84e75008803d766f2df83fdbdce22e3587"],
];

const changes = [];
for (const [version, original, before, after] of entries) {
  const file = join(store, `jiti@${version}/node_modules/jiti/dist/babel.cjs`);
  if (!existsSync(file)) continue;
  if (realpathSync(file) !== file || realpathSync(scanner) !== scanner ||
      hash(readFileSync(scanner)) !== "828e567bc845d9d26a04f66fc442b48be3b2d8e27161733fae15325cd7ea428b") {
    throw new Error("Expected a local pnpm install and the verified semver 7.8.6 scanner.");
  }
  const source = readFileSync(file, "utf8");
  const digest = hash(source);
  if (digest === after) continue;
  if (digest !== before) throw new Error(`Review the jiti ${version} Babel bundle.`);
  const updated = `const __trimSemverComparator = require("../../../../${path}");`
    + source.replace(original, "__trimSemverComparator(e)");
  if (hash(updated) !== after) throw new Error(`Unexpected jiti ${version} patch output.`);
  changes.push([file, updated]);
}

// Replace local files atomically without modifying hard links in the pnpm cache.
for (const [file, updated] of changes) {
  const temp = `${file}.${process.pid}.tmp`;
  writeFileSync(temp, updated, { flag: "wx" });
  renameSync(temp, file);
}
