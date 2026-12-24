// Lets node:test import server modules as they are: resolves the "@/" alias and extensionless
// TypeScript imports, ignores "server-only", and swaps chosen imports for stubs.
import {existsSync} from "node:fs";
import {registerHooks} from "node:module";
import {fileURLToPath, pathToFileURL} from "node:url";

const ROOT = new URL("../../", import.meta.url);
const stubs = new Map([["server-only", {}]]);

globalThis.__moduleStubs = stubs;

/** Register before the dynamic import of the module under test. */
export function stubModule(specifier, exports) {
  stubs.set(specifier, exports);
}

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (stubs.has(specifier)) {
      return {url: `stub:${encodeURIComponent(specifier)}`, shortCircuit: true};
    }

    const isAlias = specifier.startsWith("@/");

    if (isAlias || (specifier.startsWith(".") && context.parentURL?.startsWith(ROOT.href))) {
      const base = isAlias ? new URL(specifier.slice(2), ROOT) : new URL(specifier, context.parentURL);
      const typescript = `${fileURLToPath(base)}.ts`;

      if (existsSync(typescript)) {
        return {url: pathToFileURL(typescript).href, shortCircuit: true};
      }
    }

    return nextResolve(specifier, context);
  },
  load(url, context, nextLoad) {
    if (!url.startsWith("stub:")) {
      return nextLoad(url, context);
    }

    const specifier = decodeURIComponent(url.slice("stub:".length));
    const source = Object.keys(stubs.get(specifier))
      .map((name) => `export const ${name} = globalThis.__moduleStubs.get(${JSON.stringify(specifier)}).${name};`)
      .join("\n");

    return {format: "module", source, shortCircuit: true};
  },
});
