// import fs from "node:fs";
// import path from "node:path";

// const envPath = path.resolve(__dirname, "../database/.env");

// if (fs.existsSync(envPath)) {
//     const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);

//     for (const line of lines) {
//         const trimmed = line.trim();

//         if (!trimmed || trimmed.startsWith("#")) {
//             continue;
//         }

//         const separatorIndex = trimmed.indexOf("=");
//         if (separatorIndex === -1) {
//             continue;
//         }

//         const key = trimmed.slice(0, separatorIndex).trim();
//         const rawValue = trimmed.slice(separatorIndex + 1).trim();
//         const unquotedValue = rawValue.replace(/^['"]|['"]$/g, "");

//         if (!(key in process.env)) {
//             process.env[key] = unquotedValue;
//         }
//     }
// }
import path from "node:path";
import { config } from "dotenv";

config({
    path: path.resolve(__dirname, "../database/.env"),
});