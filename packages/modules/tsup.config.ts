import { defineConfig } from "tsup";

export default defineConfig({
    entry: ["src/index.ts"],
    format: ["esm", "cjs"],
    outDir: "dist",
    dts: true,
    sourcemap: true,
    clean: true,
    target: "es2022",
    splitting: false,
    treeshake: true,
    bundle: true,
    external: ["@nestjs/*", "rxjs", "reflect-metadata", "@supabase/*", "drizzle-orm", "@starter/*"]
});