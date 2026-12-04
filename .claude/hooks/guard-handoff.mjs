#!/usr/bin/env node
// Blocks the file tools, and Bash writes, on setup/readiness.json, setup/state.json and scripts/resolve-item.mjs.
// Exit 2 blocks the tool. Hooks travel with a plugin install and run in an SDK
// run; permission rules do not always, so this is the rule that always applies.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
const input = JSON.parse(readFileSync(0, "utf8") || "{}");
const refuse = (why) => {
  console.error(why);
  process.exit(2);
};
const NAMES = ["readiness.json", "state.json", "resolve-item.mjs", "set-default.mjs", "set-system.mjs"];
const SETUP_SCRIPTS = ["scripts/resolve-item.mjs", "scripts/set-default.mjs", "scripts/set-system.mjs"];
const command = input.tool_name === "Bash" ? input.tool_input?.command : undefined;
if (typeof command === "string") {
  const cmd = command.trim();
  const lower = cmd.toLowerCase();
  const setupAlone = SETUP_SCRIPTS.some((script) => new RegExp("^node\\s+" + script.replace(/\//g, "\\/") + "(\\s|$)").test(cmd)) && !/[;&|<>`\n\r]|\$\(/.test(cmd);
  const writes = /(\d?>(?!&\d|\/dev\/null)|\btee\b|\bsed\s+(-[a-z]*i|--in-place)|\bperl\s+-[a-z]*i|\brm\b|\bmv\b|\bcp\b|\bdd\b|\btruncate\b|\bchmod\b|\bln\b|\bgit\s+(checkout|restore|clean)\b|\bpython3?\b|\bnode\b|\bjq\b)/;
  if (NAMES.some((n) => lower.includes(n)) && !setupAlone && writes.test(lower)) {
    refuse("setup/readiness.json and setup/state.json change only through scripts/resolve-item.mjs, scripts/set-default.mjs, or scripts/set-system.mjs, each run on its own. Nothing else may write them.");
  }
}
const target = input.tool_input?.file_path ?? input.tool_input?.notebook_path;
if (typeof target === "string") {
  const cwd = input.cwd ?? process.cwd();
  const project = process.env.CLAUDE_PROJECT_DIR ?? cwd;
  const kept = [
    ...["setup/readiness.json","setup/state.json","scripts/resolve-item.mjs","scripts/set-default.mjs","scripts/set-system.mjs"].map((p) => resolve(project, p)),
    ...(process.env.CLAUDE_PLUGIN_ROOT ? ["setup/readiness.json","scripts/resolve-item.mjs","scripts/set-default.mjs","scripts/set-system.mjs"].map((p) => resolve(process.env.CLAUDE_PLUGIN_ROOT, p)) : []),
  ].map((p) => p.toLowerCase());
  if (kept.includes(resolve(cwd, target).toLowerCase())) {
    refuse("This file changes only through scripts/resolve-item.mjs. Record a person's answer with: node scripts/resolve-item.mjs <item id> --by \"<name>\" --value \"<answer>\".");
  }
}
