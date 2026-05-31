import { defineConfig } from "tsup";

export default defineConfig({
    entry: {
        "channels": "src/channels.ts",
        "header-keys": "src/header-keys.ts",
        "user-roles": "src/user-roles.ts",
        "principals": "src/principals.ts",
    },
    format: ["esm", "cjs"],
    outDir: "dist",
    dts: true,
    sourcemap: true,
    clean: true,
    target: "es2022",
    splitting: false,
    treeshake: true,
    bundle: false
});
