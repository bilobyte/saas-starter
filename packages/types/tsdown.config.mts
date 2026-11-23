import { defineConfig } from "tsdown";

export default defineConfig({
    entry: ["src/index.ts"],
    format: ["esm", "cjs"],
    outExtensions: ({ format }) => ({
        js: format === "es" ? ".mjs" : ".js",
        dts: format === "es" ? ".d.mts" : ".d.ts",
    }),
    outDir: "dist",
    dts: true,
    sourcemap: true,
    clean: true,
    target: "es2022",
    deps: { neverBundle: true },
});
