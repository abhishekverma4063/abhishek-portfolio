/**
 * Code-Side Sync CLI — Upserts items from `src/data/portfolio.ts` into Supabase
 * WITHOUT deleting DB-only records unless `--prune` is explicitly passed.
 *
 * Usage:
 *   npm run seed:portfolio
 *   npm run seed:portfolio -- --insert-missing
 *   npm run seed:portfolio -- --prune
 */
import fs from "fs";
import path from "path";
import { runPortfolioSeed } from "../src/lib/seed-service";

function loadDotEnvLocal() {
  const envPath = path.join(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, "utf8");
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eqIndex = line.indexOf("=");
    if (eqIndex <= 0) continue;
    const key = line.slice(0, eqIndex).trim();
    let value = line.slice(eqIndex + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = value;
    }
  }
}

async function main() {
  loadDotEnvLocal();
  const args = new Set(process.argv.slice(2));
  const prune = args.has("--prune");
  const mode = args.has("--insert-missing") ? "insert_missing" : "upsert";

  console.log(
    `[seed:portfolio] Running with mode="${mode}", prune=${prune}...`
  );

  const summary = await runPortfolioSeed({ mode, prune });
  console.log("[seed:portfolio] Complete!");
  console.table(summary.counts);
}

main().catch((err) => {
  console.error("[seed:portfolio] Failed:", err.message || err);
  process.exit(1);
});
