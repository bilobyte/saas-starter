import { seedLocation } from "./seed-location";
import { seedOwner } from "./seed-owner";
import { seedSystemTags } from "./seed-systen-tags";
import { runSeedAsMain } from "./_utils";

const seeds = [
    seedLocation,
    seedOwner,
    seedSystemTags,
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
