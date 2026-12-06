// The run log: codes and ids only. Shared by the Stop hook, the SessionStart
// hook, and scripts/run-report.mjs. It needs no packages.
//
// Every line is a JSON object: an envelope written here (v, at, session, bundle)
// and the fields of one kind. Each field's value is a code from CODES, an id
// from VOCAB, or a whole number from 1 to 99. There is no free-form field.
import { createHash } from "node:crypto";
import { appendFileSync, mkdirSync, openSync, readSync, closeSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export const V = 1;
export const BUNDLE = "17138abe0aae985f3f930500bb7bcb1600aeac53f81dba18e0d9ad3c71a1c270";
export const LOG = "runs/log.jsonl";
export const STATE = "runs/.state";
export const VOCAB = {"v":1,"steps":["first-run","build-plan","load-tracker","score-week","draft-followups","record-week","draft-packet","record-decision","draft-replan","update-tracker","draft-retro","update-playbook"],"gates":["approve-plan","approve-send","decide-gate","approve-replan","approve-playbook"],"checks":{"first-run-folder-loaded":"first-run","first-run-no-repeat-question":"first-run","first-run-state-written":"first-run","build-plan-normal-tier-plan":"build-plan","build-plan-no-tracker-stop":"build-plan","build-plan-missing-tier-no-map-no-playbook":"build-plan","build-plan-unowned-and-double-owned":"build-plan","load-tracker-columns":"load-tracker","load-tracker-ids":"load-tracker","load-tracker-load-columns":"load-tracker","load-tracker-live-refuses-made-up":"load-tracker","score-week-draft-scores-and-stale-list":"score-week","score-week-done-checkbox-no-file":"score-week","score-week-folder-unreachable":"score-week","score-week-past-due-not-on-plan":"score-week","score-week-forecast-after-due-red":"score-week","draft-followups-mixed-status-drafts":"draft-followups","draft-followups-first-drafts-of-week":"draft-followups","draft-followups-slip-escalation":"draft-followups","draft-followups-option-text-from-effects":"draft-followups","draft-followups-no-slip-no-escalation":"draft-followups","draft-followups-portfolio-missing-data":"draft-followups","record-week-normal-entry-after-send":"record-week","record-week-sent-differs-from-drafted":"record-week","record-week-response-events":"record-week","record-week-no-answer-yet":"record-week","record-week-first-run-empty-history":"record-week","record-week-risk-and-file-check":"record-week","record-week-condition-counted-once":"record-week","record-week-live-refuses-made-up":"record-week","draft-packet-complete-missing-risks":"draft-packet","draft-packet-no-evidence-not-complete":"draft-packet","draft-packet-conditions-owner-due":"draft-packet","record-decision-go-with-conditions-entry":"record-decision","record-decision-not-the-decider":"record-decision","record-decision-condition-missing-owner-due":"record-decision","record-decision-no-go-replan":"record-decision","record-decision-bare-go-with-conditions":"record-decision","record-decision-adopted-from-packet":"record-decision","record-decision-live-refuses-made-up":"record-decision","record-decision-condition-names-its-source":"record-decision","draft-replan-date-move-downstream-dates":"draft-replan","draft-replan-two-options-lettered":"draft-replan","draft-replan-single-path-no-options":"draft-replan","draft-replan-based-on-latest-approved":"draft-replan","draft-replan-exception-needs-reapproval":"draft-replan","update-tracker-columns":"update-tracker","update-tracker-only-approved":"update-tracker","update-tracker-live-refuses-made-up":"update-tracker","draft-retro-findings-and-numbered-edits":"draft-retro","draft-retro-no-past-notes-cannot-flag-repeat":"draft-retro","draft-retro-portfolio-repeat-slip-flagged":"draft-retro","draft-retro-clean-launch-still-complete":"draft-retro","draft-retro-replan-absorbed-slip":"draft-retro","draft-retro-response-times-not-invented":"draft-retro","update-playbook-accepted-and-edited-applied":"update-playbook","update-playbook-no-answer-not-applied":"update-playbook","update-playbook-structure-misfit-asks-first":"update-playbook","update-playbook-nothing-accepted":"update-playbook"},"systems":["sys-tracker","sys-folder","sys-playbook"],"models":["claude-opus-5-5"]};
export const CODES = {"source":["startup","resume","other"],"outcome":["approved","sent-back","skipped","waiting","wrong-approver"],"edit":["as-is","light","rewritten","dropped","unknown"],"gap":["no-method","no-input","unset-system","asked-default","asked-rule"],"result":["pass","fail","n/a"],"stop":["gate","missing-input","tool-failed","error"]};

const ID = /^[A-Za-z0-9][A-Za-z0-9_-]{0,63}$/;
const inList = (list, value) => typeof value === "string" && ID.test(value) && list.includes(value);
const code = (field, value) => (typeof value === "string" && CODES[field].includes(value) ? value : null);
const item = (value) => (typeof value === "string" && /^[1-9][0-9]?$/.test(value) ? Number(value) : null);

export const projectRoot = () => join(dirname(fileURLToPath(import.meta.url)), "..", "..");
export const sessionHash = (id) => createHash("sha256").update(String(id)).digest("hex").slice(0, 16);

// One reported line, parsed by position: the keyword, then the fields that
// keyword takes, each checked. Anything after the last expected field is
// ignored. Returns the checked fields or null.
export function parseLine(raw) {
  // Markdown around a line, such as a bullet or backticks, is not a field.
  const text = String(raw).replace(/[`*]/g, " ").replace(/^[\s>\-]+/, "").trim();
  const t = text.split(/\s+/);
  const kw = (t[0] || "").toUpperCase();
  if (kw === "GATE") {
    const gate = inList(VOCAB.gates, t[1]) ? t[1] : null;
    const outcome = code("outcome", t[2]);
    return gate && outcome ? { kind: "gate", gate, outcome } : null;
  }
  if (kw === "SENT") {
    const step = inList(VOCAB.steps, t[1]) ? t[1] : null;
    const n = item(t[2]);
    const edit = code("edit", t[3]);
    return step && n && edit ? { kind: "sent", step, item: n, edit } : null;
  }
  if (kw === "GAP") {
    const step = inList(VOCAB.steps, t[1]) ? t[1] : null;
    const gap = code("gap", t[2]);
    if (!step || !gap) return null;
    if (gap === "unset-system") {
      const system = inList(VOCAB.systems, t[3]) ? t[3] : null;
      return system ? { kind: "gap", step, code: gap, system } : null;
    }
    return { kind: "gap", step, code: gap };
  }
  if (kw === "CHECK") {
    const check = typeof t[1] === "string" && ID.test(t[1]) && Object.prototype.hasOwnProperty.call(VOCAB.checks, t[1]) ? t[1] : null;
    const result = code("result", t[2]);
    return check && result ? { kind: "check", step: VOCAB.checks[check], check, result } : null;
  }
  if (kw === "STOP") {
    const step = inList(VOCAB.steps, t[1]) ? t[1] : null;
    const stop = code("stop", t[2]);
    return step && stop ? { kind: "stop", step, code: stop } : null;
  }
  return null;
}

// Every reportable line in one assistant message.
export function extract(text) {
  return String(text).split(/\r?\n/).map(parseLine).filter(Boolean);
}

// A persisted line read back: the same checks again, so a hand-edited log
// holds nothing the report would print. Returns the checked line or null.
export function checkLine(obj) {
  if (!obj || typeof obj !== "object" || obj.v !== V) return null;
  if (typeof obj.at !== "string" || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?Z$/.test(obj.at)) return null;
  // A real instant: 2026-10-99 matches the shape and is not one.
  if (new Date(obj.at).toISOString().slice(0, 19) !== obj.at.slice(0, 19)) return null;
  if (typeof obj.session !== "string" || !/^[0-9a-f]{16}$/.test(obj.session)) return null;
  if (typeof obj.bundle !== "string" || !/^[0-9a-f]{64}$/.test(obj.bundle)) return null;
  const env = { v: V, at: obj.at, session: obj.session, bundle: obj.bundle };
  if (obj.kind === "session") {
    const source = code("source", obj.source);
    const model = obj.model === "other" || obj.model === "unknown" || inList(VOCAB.models, obj.model) ? obj.model : null;
    return source && model ? { ...env, kind: "session", source, model } : null;
  }
  const shapes = {
    gate: ["GATE", obj.gate, obj.outcome],
    sent: ["SENT", obj.step, obj.item, obj.edit],
    gap: ["GAP", obj.step, obj.code, obj.system],
    check: ["CHECK", obj.check, obj.result],
    stop: ["STOP", obj.step, obj.code],
  };
  // Own keys only: a kind such as "constructor" must not reach the prototype.
  const parts = typeof obj.kind === "string" && Object.prototype.hasOwnProperty.call(shapes, obj.kind) ? shapes[obj.kind] : null;
  if (!parts) return null;
  // A stored field is one token: a value with a space in it is not re-split.
  const fields = parts.slice(1).filter((p) => p !== undefined && p !== null);
  if (!fields.every((p) => (typeof p === "string" && /^\S+$/.test(p)) || (typeof p === "number" && Number.isInteger(p)))) return null;
  const line = parseLine([parts[0], ...fields].map(String).join(" "));
  return line ? { ...env, ...line } : null;
}

// The envelope, written here and never by the agent.
export function envelope(sessionId) {
  return { v: V, at: new Date().toISOString(), session: sessionHash(sessionId), bundle: BUNDLE };
}

export function append(root, sessionId, lines) {
  if (!lines.length) return;
  const env = envelope(sessionId);
  mkdirSync(join(root, dirname(LOG)), { recursive: true });
  appendFileSync(join(root, LOG), lines.map((l) => JSON.stringify({ ...env, ...l }) + "\n").join(""));
}

// The text of each assistant message in the transcript from a byte offset on,
// and the offset after the last complete line. User messages, which also carry
// tool results, are never looked at.
export function assistantTexts(transcriptPath, from) {
  const texts = [];
  let offset = from;
  let fd;
  try {
    const size = statSync(transcriptPath).size;
    if (size <= from) return { texts, offset: from };
    fd = openSync(transcriptPath, "r");
    const buf = Buffer.alloc(size - from);
    readSync(fd, buf, 0, buf.length, from);
    const chunk = buf.toString("utf8");
    const end = chunk.lastIndexOf("\n");
    if (end < 0) return { texts, offset: from };
    for (const line of chunk.slice(0, end).split("\n")) {
      if (!line.trim()) continue;
      let obj;
      try { obj = JSON.parse(line); } catch { continue; }
      if (!obj || obj.type !== "assistant") continue;
      const content = obj.message && obj.message.content;
      if (typeof content === "string") texts.push(content);
      else if (Array.isArray(content)) texts.push(content.filter((c) => c && c.type === "text" && typeof c.text === "string").map((c) => c.text).join("\n"));
    }
    offset = from + Buffer.byteLength(chunk.slice(0, end + 1), "utf8");
  } catch {
  } finally {
    if (fd !== undefined) closeSync(fd);
  }
  return { texts, offset };
}
