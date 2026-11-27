import { defineConfig } from "tsdown";

export default defineConfig({
    entry: {
        "channels": "src/channels.ts",
        "header-keys": "src/header-keys.ts",
        "user-roles": "src/user-roles.ts",
        "principals": "src/principals.ts",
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
    unbundle: true
});
