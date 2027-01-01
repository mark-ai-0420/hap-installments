
import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const requireNode = createRequire(import.meta.url);

export function loadTsModule(relativePath) {
  const filename = path.resolve(root, relativePath);
  function requireModule(id) {
    if (id.startsWith("node:")) return requireNode(id);
    if (id.startsWith("@/") || id.startsWith(".")) {
      const target = id.startsWith("@/") ? path.join(root, "src", id.slice(2)) : path.resolve(path.dirname(filename), id);
      return loadTsModule(target.endsWith(".ts") ? target : target + ".ts");
    }
    throw new Error(`Unsupported test import: ${id}`);
  }
  const { outputText } = ts.transpileModule(fs.readFileSync(filename, "utf8"), {
    fileName: filename,
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2017,
    },
  });
  const loaded = { exports: {} };
  new Function("exports", "module", "require", outputText)(loaded.exports, loaded, requireModule);
  return loaded.exports;
}
