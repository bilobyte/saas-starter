import { seedAdmin } from "./seed-admin";
import { runSeedAsMain } from "./_utils";

const seeds = [
    seedAdmin,
];

async function seedSelected() {
    for (const seed of seeds) {
        await seed();
    }
}

async function main() {
    await runSeedAsMain("seed", seedSelected);
}

void main();
