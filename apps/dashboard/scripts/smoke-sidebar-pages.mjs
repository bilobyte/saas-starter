import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const packageRoot = path.resolve(__dirname, "..");
const appRoot = path.join(packageRoot, "src", "app");

const SIDEBAR_CONFIGS = [
  {
    name: "organization-main",
    file: path.join(
      appRoot,
      "(dashboard)",
      "(organization)",
      "(main)",
      "_components",
      "sidebar.tsx"
    ),
    toPagePath: (href) => {
      const base = path.join(appRoot, "(dashboard)", "(organization)", "(main)");
      return href === "/"
        ? path.join(base, "page.tsx")
        : path.join(base, href.slice(1), "page.tsx");
    },
  },
  {
    name: "organization-settings",
    file: path.join(
      appRoot,
      "(dashboard)",
      "(organization)",
      "(settings)",
      "_components",
      "sidebar.tsx"
    ),
    toPagePath: (href) => {
      const base = path.join(appRoot, "(dashboard)", "(organization)", "(settings)", "settings");
      const suffix = href.replace(/^\/settings/, "").replace(/^\//, "");
      return suffix.length === 0
        ? path.join(base, "page.tsx")
        : path.join(base, suffix, "page.tsx");
    },
  },
  {
    name: "location-main",
    file: path.join(
      appRoot,
      "(dashboard)",
      "(location)",
      "l",
      "[location_id]",
      "(main)",
      "_components",
      "sidebar.tsx"
    ),
    toPagePath: (href) => {
      const base = path.join(appRoot, "(dashboard)", "(location)", "l", "[location_id]", "(main)");
      if (href === "/") return path.join(base, "page.tsx");
      return path.join(base, href.slice(1), "page.tsx");
    },
  },
  {
    name: "location-settings",
    file: path.join(
      appRoot,
      "(dashboard)",
      "(location)",
      "l",
      "[location_id]",
      "(settings)",
      "_components",
      "sidebar.tsx"
    ),
    toPagePath: (href) => {
      const base = path.join(
        appRoot,
        "(dashboard)",
        "(location)",
        "l",
        "[location_id]",
        "(settings)",
        "settings"
      );
      const suffix = href.replace(/^\/settings/, "").replace(/^\//, "");
      return suffix.length === 0
        ? path.join(base, "page.tsx")
        : path.join(base, suffix, "page.tsx");
    },
  },
];

const TITLE_PATTERNS = [
  /<PageTitle>/,
  /PageHeaderDeprecated/,
  /<h1[\s>]/,
  /<title>/,
  /<[A-Z][A-Za-z0-9]*/,
];

function extractHrefs(content) {
  const hrefs = new Set();
  const patterns = [
    /href\s*:\s*"(\/[^"]*)"/g,
    /href\s*:\s*(?:locationScopedHref|s)\(\s*"(\/[^"]*)"/g,
  ];

  for (const pattern of patterns) {
    for (const match of content.matchAll(pattern)) {
      const href = match[1];
      if (href) hrefs.add(href);
    }
  }

  return [...hrefs];
}

const missingPages = [];
const missingTitle = [];
let checkedCount = 0;

for (const config of SIDEBAR_CONFIGS) {
  const content = fs.readFileSync(config.file, "utf8");
  const hrefs = extractHrefs(content);

  for (const href of hrefs) {
    const pagePath = config.toPagePath(href);
    checkedCount += 1;

    if (!fs.existsSync(pagePath)) {
      missingPages.push({ sidebar: config.name, href, pagePath: path.relative(packageRoot, pagePath) });
      continue;
    }

    const pageContent = fs.readFileSync(pagePath, "utf8");
    const hasTitle = TITLE_PATTERNS.some((pattern) => pattern.test(pageContent));
    if (!hasTitle) {
      missingTitle.push({ sidebar: config.name, href, pagePath: path.relative(packageRoot, pagePath) });
    }
  }
}

if (missingPages.length > 0 || missingTitle.length > 0) {
  console.error("Sidebar smoke check failed.");

  if (missingPages.length > 0) {
    console.error("Missing page routes:");
    for (const entry of missingPages) {
      console.error(`- [${entry.sidebar}] ${entry.href} -> ${entry.pagePath}`);
    }
  }

  if (missingTitle.length > 0) {
    console.error("Pages missing a detectable title pattern:");
    for (const entry of missingTitle) {
      console.error(`- [${entry.sidebar}] ${entry.href} -> ${entry.pagePath}`);
    }
  }

  process.exit(1);
}

console.log(`Sidebar smoke check passed (${checkedCount} links verified).`);
