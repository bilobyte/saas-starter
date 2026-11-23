import { defineConfig } from "tsdown";

export default defineConfig({
    entry: {
        index: "src/index.ts",
        "schema/index": "src/schema/index.ts",
        "types/index": "src/types/index.ts",
    },
    format: ["esm", "cjs"],
    outExtensions: ({ format }) => ({
        js: format === "es" ? ".js" : ".cjs",
        dts: format === "es" ? ".d.ts" : ".d.cts",
    }),
    outDir: "dist",
    dts: true,
    sourcemap: true,
    clean: true,
    target: "es2022",
    deps: { neverBundle: true },
});
