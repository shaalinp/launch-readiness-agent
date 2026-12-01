// The practice launch's mechanics. A pure module: it runs the same in a
// browser and in Node (the tests), and owns no screen.
//
// Every score, colour, reason and "is this date realistic" verdict comes from
// the agent's own calculator (calc-lib.mjs, copied at build time from the
// Studio commit the pinned release was built from). This file only does two
// things: it turns the visitor's choices into tracker rows, and it hands the
// rows to score() and effects(). It never decides a colour itself.
import * as L from "./calc-lib.mjs";
import { RULES, SAMPLE } from "./fixture.mjs";
import { WEEKS, KINDS, NOUNS } from "./practice-data.mjs";

export { WEEKS, KINDS, SAMPLE };

export const HEADER = "Launch,Task ID,Task,Seat,Owner,Gate,Lead time,Original due,Due,Forecast,Done date,Status,Risk,Blocked by,Blocks,Deliverable,File check,Parent task,Waiver,Flag,Last update,Notes".split(",");

/** The calculator's colours, in the agent's words. Red means off track, not late. */
export const LABEL = { green: "on track", amber: "at risk", red: "off track" };
export const CLASS = { green: "ok", amber: "risk", red: "off" };

const OWNERS = { PM: "Riley", PMM: "Dana", Legal: "Maya", "Pricing and packaging": "Dev", "Sales engineering": "Jo", "Customer success": "Lee", Enablement: "Kim", "Launch lead": "Dana" };
const BASE = L.computeDues(RULES).tasks;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** 2027-04-27 -> "Apr 27". */
export function pretty(iso) {
  const m = /^\d{4}-(\d{2})-(\d{2})$/.exec(iso ?? "");
  return m ? `${MONTHS[Number(m[1]) - 1]} ${Number(m[2])}` : String(iso ?? "");
}

const clone = (x) => structuredClone(x);

export function initial() {
  return { week: 0, phase: "choose", version: 1, rules: RULES, edits: {}, dropped: {}, frozen: {}, picks: [] };
}

function applyEdits(state, edits, asOf) {
  for (const [task, e] of Object.entries(edits ?? {})) {
    const cur = (state.edits[task] ??= {});
    for (const [k, v] of Object.entries(e)) cur[k] = v === "@asOf" ? asOf : v;
  }
}

/** The tracker rows as the agent would hold them on this date. */
function rowObjects(state, asOf) {
  const now = new Map(L.computeDues(state.rules).tasks.map((t) => [t.task, t]));
  return BASE.map((b) => {
    const t = now.get(b.task);
    const e = state.edits[b.task] ?? {};
    const waiver = state.dropped[b.task] ?? "";
    // A finished row keeps the dates it finished with: a re-plan changes open work, never history (as in the calculator's effects()).
    const fz = state.frozen[b.task];
    const due = fz ? fz.due : t ? t.due : b.due;
    const forecast = fz ? fz.forecast : e.Forecast ?? "";
    const finish = fz ? fz.done : forecast || due;
    // Work is done by its date unless an event touched it; a slipped task stays open until its new date passes.
    const done = !waiver && (fz ? true : finish < asOf);
    return {
      Launch: SAMPLE.launch,
      "Task ID": b.task,
      Task: b.name,
      Seat: b.seat,
      Owner: e.Owner ?? OWNERS[b.seat] ?? b.seat,
      "Lead time": b.lead_time ?? "",
      "Original due": b.due,
      Due: due,
      Forecast: forecast,
      "Done date": done ? finish : "",
      Status: waiver ? "Waived" : done ? "Done" : "In progress",
      "Blocked by": t ? t.blocked_by.join("; ") : "",
      Blocks: t ? t.blocks.join("; ") : "",
      Waiver: waiver,
      "Last update": e["Last update"] ?? asOf,
    };
  });
}

/** The tracker as a table the calculator reads. */
export function trackerTable(state, asOf) {
  return [HEADER, ...rowObjects(state, asOf).map((r) => HEADER.map((h) => r[h] ?? ""))];
}

/** Rows already done on this date keep the dates they have now, whatever the next re-plan does. */
function freezeDone(state, asOf) {
  for (const r of rowObjects(state, asOf)) {
    if (r.Status === "Done" && !state.frozen[r["Task ID"]]) state.frozen[r["Task ID"]] = { due: r.Due, forecast: r.Forecast, done: r["Done date"] };
  }
}

/** The tracker as CSV text, exactly what the agent's tracker file would hold. */
export function trackerCsv(state, asOf) {
  const q = (v) => (/[",\n]/.test(v) ? `"${String(v).replace(/"/g, '""')}"` : String(v));
  return trackerTable(state, asOf).map((r) => r.map(q).join(",")).join("\n") + "\n";
}

function summarize(out, state) {
  const meta = new Map(BASE.map((b) => [b.task, b]));
  const rows = out.rows.map((r) => ({
    task: r.task,
    name: r.name,
    seat: meta.get(r.task)?.seat ?? "",
    owner: r.owner,
    status: r.status,
    due: r.due,
    forecast: r.forecast,
    risk: r.risk ?? null,
    label: r.risk ? LABEL[r.risk] : null,
    reasons: (r.reasons ?? []).map((x) => x.detail),
  }));
  const order = { red: 0, amber: 1 };
  const attention = rows.filter((r) => r.risk === "red" || r.risk === "amber").sort((a, b) => order[a.risk] - order[b.risk] || a.task.localeCompare(b.task));
  const dates = out.launch_dates.map((d) => ({
    anchor: d.anchor,
    name: d.anchor === "EA" ? "Early access" : "General availability",
    date: d.date,
    realistic: d.realistic,
    because: d.because ?? [],
  }));
  return { counts: out.counts, rows, attention, dates, warnings: out.warnings ?? [], names: Object.fromEntries(rows.map((r) => [r.task, r.name])), planVersion: state.rules.plan_version };
}

/** This week's check-in: scores, reasons, and whether each launch date is still realistic. */
export function checkIn(state) {
  const asOf = WEEKS[state.week].asOf;
  const out = L.score(state.rules, trackerTable(state, asOf), asOf);
  return { asOf, ...summarize(out, state) };
}

function startWeek(state, week) {
  const s = clone(state);
  s.week = week;
  s.phase = "choose";
  applyEdits(s, WEEKS[week].edits, WEEKS[week].asOf);
  return s;
}

/** Week 1, with its event already in the tracker. */
export function begin() {
  return startWeek(initial(), 0);
}

export function event(state) {
  const { title, body, asOf } = WEEKS[state.week];
  return { week: state.week + 1, weeks: WEEKS.length, asOf, title, body };
}

/** The moves on offer this week, as the screen shows them. */
export function moves(state) {
  return WEEKS[state.week].moves.map((m) => ({ id: m.id, kind: KINDS[m.id], label: m.label ?? "Wait a week", hint: m.hint ?? "Change nothing, and see what the next check-in finds." }));
}

function changesBetween(before, after, state) {
  const was = new Map(before.rows.map((r) => [r.task, r]));
  const now = new Map(after.rows.map((r) => [r.task, r]));
  const out = [];
  for (const r of after.rows) {
    const w = was.get(r.task);
    if ((w?.risk ?? null) !== r.risk || (w?.status ?? null) !== r.status) out.push({ task: r.task, name: r.name, from: w?.label ?? w?.status ?? null, to: r.label ?? r.status });
  }
  // A task that leaves the scored rows was dropped from scope or finished: say which.
  for (const w of before.rows) {
    if (!now.has(w.task)) out.push({ task: w.task, name: w.name, from: w.label ?? w.status, to: state.dropped[w.task] ? "dropped from scope" : "done" });
  }
  return out.sort((a, b) => a.task.localeCompare(b.task));
}

/** Apply a move. Returns the new state and what the visitor sees: the re-score, what changed, and the draft. */
export function choose(state, moveId) {
  const wk = WEEKS[state.week];
  const mv = wk.moves.find((m) => m.id === moveId);
  if (!mv) throw new Error(`week ${state.week + 1} has no move "${moveId}"`);
  if (state.phase !== "choose") throw new Error("this week's move is already made");
  const before = checkIn(state);
  const s = clone(state);
  freezeDone(s, wk.asOf);
  applyEdits(s, mv.edits, wk.asOf);
  let fx = null;
  if (mv.option) {
    const o = mv.option;
    const option = {
      option: "A",
      label: mv.label,
      plan_version: `v${s.version + 1}`,
      approved_by: "You (practice launch)",
      reason: o.reason,
      ...(o.dues ? { dues: o.dues } : {}),
      ...(o.anchors ? { anchors: o.anchors } : {}),
      ...(o.drop_tasks ? { drop_tasks: o.drop_tasks } : {}),
    };
    fx = L.effects(s.rules, trackerTable(s, wk.asOf), option, wk.asOf);
    s.rules = fx.proposed_rules;
    s.version += 1;
    for (const d of o.drop_tasks ?? []) s.dropped[d.task] = `Dropped from scope in plan-${s.rules.plan_version}: ${d.reason}`;
  }
  s.picks.push({ week: state.week + 1, move: moveId });
  s.phase = "result";
  const after = checkIn(s);
  const d = mv.draft;
  return {
    state: s,
    result: {
      move: { id: mv.id, kind: KINDS[mv.id], label: mv.label ?? "Wait a week" },
      reply: mv.reply ?? null,
      before,
      after,
      changes: changesBetween(before, after, s),
      effects: fx && { text: fx.text, newlyAtRisk: fx.newly_at_risk, clearedRisk: fx.no_longer_at_risk, rowChanges: fx.row_changes.filter((c) => c.column === "Due"), dates: fx.launch_dates_after },
      draft: d ? { kind: d.kind, to: d.to, body: d.body ?? `${d.intro}\n\n${fx.text}\n\nThanks, Dana` } : null,
    },
  };
}

/** After this week's result: the next week's event, or the end. */
export function next(state) {
  if (state.phase !== "result") throw new Error("pick a move first");
  if (state.week === WEEKS.length - 1) return { ...clone(state), phase: "end" };
  return startWeek(state, state.week + 1);
}

/** The end of the game: what the final check-in says about early access, and the moves used. */
export function ending(state) {
  const final = checkIn(state);
  const ea = final.dates.find((d) => d.anchor === "EA");
  const used = {};
  for (const p of state.picks) used[p.move] = (used[p.move] ?? 0) + 1;
  const moved = ea.date !== SAMPLE.ea;
  const off = final.counts.red ?? 0;
  const risk = final.counts.amber ?? 0;
  const headline = moved
    ? `Early access moved from ${pretty(SAMPLE.ea)} to ${pretty(ea.date)}`
    : ea.realistic
      ? `Early access ${pretty(ea.date)}: held`
      : `Early access ${pretty(ea.date)}: no longer realistic`;
  const usedText = Object.keys(KINDS).filter((k) => used[k]).map((k) => `${used[k]} ${NOUNS[k][used[k] === 1 ? 0 : 1]}`).join(", ");
  const lines = [
    "Practice launch: Cobaltline Insights",
    `${headline}.`,
    `Going into the Beta review: ${off} off track, ${risk} at risk.`,
    `Moves: ${usedText}.`,
  ];
  if (!ea.realistic && ea.because.length) lines.splice(2, 0, ea.because[0]);
  return { headline, usedText, held: !moved && ea.realistic, moved, ea, counts: final.counts, attention: final.attention, used, names: final.names, shareText: lines.join("\n") };
}
