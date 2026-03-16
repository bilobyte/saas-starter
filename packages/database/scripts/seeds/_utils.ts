import { pathToFileURL } from "node:url";

export function isExecutedDirectly(moduleUrl: string): boolean {
    const entry = process.argv[1];
    if (!entry) return false;
    return moduleUrl === pathToFileURL(entry).href;
}

export async function runSeedAsMain(seedName: string, fn: () => Promise<void>) {
    try {
        await fn();
        console.log(`✅ ${seedName} completed.`);
        process.exit(0);
    } catch (error) {
        console.error(`❌ ${seedName} failed:`, error);
        process.exit(1);
    }
}
