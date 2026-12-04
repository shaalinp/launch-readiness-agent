#!/usr/bin/env node
// Record where a system lives. Thin wrapper around setup/state.json.
import { existsSync, readFileSync, renameSync, writeFileSync } from "node:fs";
const STATE = "setup/state.json";
const args = process.argv.slice(2);
const usage = "Usage: node scripts/set-system.mjs <systemId> located <path> [--by <name>]";
const SYSTEMS_FILE = "setup/systems.json";
if (args.length < 3 || args[1] !== "located") {
  console.error(usage);
  process.exit(2);
}
const [systemId, , location] = args;
const byFlag = args.indexOf("--by");
const by = byFlag >= 0 ? args[byFlag + 1]?.trim() : "";
if (!systemId || !location?.trim()) {
  console.error(usage);
  process.exit(2);
}
if (!existsSync(SYSTEMS_FILE)) { console.error(`${SYSTEMS_FILE} is missing.`); process.exit(1); }
let setup;
try { setup = JSON.parse(readFileSync(SYSTEMS_FILE, "utf8")); } catch { console.error(`${SYSTEMS_FILE} could not be read.`); process.exit(1); }
const known = setup.systems ?? {};
const resolvedId =
  known[systemId]
    ? systemId
    : Object.keys(known).find((id) => id.replace(/^sys-/, "") === systemId.replace(/^sys-/, ""));
if (!resolvedId) { console.error(`Unknown system "${systemId}". Nothing was written.`); process.exit(1); }
const itemId = `system-connected:${resolvedId}:binding`;
let state = { resolved: [] };
if (existsSync(STATE)) {
  try {
    state = JSON.parse(readFileSync(STATE, "utf8"));
  } catch {
    console.error(`${STATE} could not be read. Nothing was written.`);
    process.exit(1);
  }
}
const entry = { itemId, at: new Date().toISOString(), by: by || "setup", value: location.trim() };
const rest = (state.resolved ?? []).filter((r) => r.itemId !== itemId);
state.resolved = [...rest, entry];
state.systems = { ...(state.systems ?? {}), [resolvedId]: { location: location.trim(), at: entry.at, by: entry.by, itemId, value: location.trim() } };
const tmp = `${STATE}.tmp-${process.pid}`;
writeFileSync(tmp, `${JSON.stringify(state, null, 2)}\n`);
renameSync(tmp, STATE);
console.log(`Recorded ${resolvedId} at ${location.trim()}.`);
