
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

// Load dependency-free TypeScript modules using the existing TypeScript compiler.
export function loadTsModule(relativePath) {
  const filename = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", relativePath);
  const { outputText } = ts.transpileModule(fs.readFileSync(filename, "utf8"), {
    fileName: filename,
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2017,
    },
  });
  const loaded = { exports: {} };
  new Function("exports", "module", outputText)(loaded.exports, loaded);
  return loaded.exports;
}
