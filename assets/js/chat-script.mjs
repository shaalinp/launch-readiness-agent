// The practice launch as a chat replay: three Mondays with the agent on the
// sample launch. A pure module (it runs in the browser and in the tests).
//
// The words are written here; every number, colour, date and reason comes from
// the agent's own calculator, through practice-engine.mjs, on one fixed path:
//   week 1  the Legal slip; you send Maya the nudge (she replies with Apr 5)
//   week 2  skipped, and said so: pricing slips; you ask Priya to push (it lands Apr 2)
//   week 3  the demo environment is wiped; early access no longer holds
//           A: move early access a week    B: run early access on recorded demos
// The calculator's reasons are rewritten into plain English by fixed patterns.
// A reason no pattern matches is shown in the calculator's own words, with
// dates and task IDs made readable, and the tests fail so a person rewords it.
import * as E from "./practice-engine.mjs";
import * as L from "./calc-lib.mjs";
import { RULES } from "./fixture.mjs";

const pretty = E.pretty;
export { pretty };

/** Short, plain names for the tasks the replay talks about: [as a row, inside a sentence]. */
export const SHORT = {
  T04: ["Pricing approval", "pricing approval"],
  T06: ["Billing setup", "billing setup"],
  T07: ["Sales pricing slide", "the sales pricing slide"],
  T08: ["Claims and terms review", "the claims and terms review"],
  T09: ["Early-access terms", "the early-access terms"],
  T10: ["Sales enablement", "sales enablement"],
  T11: ["Demo environment", "the demo environment"],
  T13: ["Customer list and invites", "the customer list and invites"],
};
const rowName = (id, fallback) => SHORT[id]?.[0] ?? fallback ?? id;
const refName = (id) => SHORT[id]?.[1] ?? id;
const dates = (s) => s.replace(/\b\d{4}-\d{2}-\d{2}\b/g, (d) => pretty(d));
const ids = (s) => s.replace(/\bT\d{2}\b/g, (id) => refName(id));

/** The calculator's reason, in plain English. `fallback` is true when no pattern matched. */
export function plainReason(detail) {
  const rules = [
    [/^Forecast (\S+) is (\d+) days? after Due (\S+)$/, (m) => `forecast ${pretty(m[1])}, ${m[2]} days after its ${pretty(m[3])} due date`],
    [/^(\d+) days? past Due (\S+)$/, (m) => `${m[1]} days past its ${pretty(m[2])} due date`],
    [/^blocked by red (T\d+), whose slip of (\d+) days? is larger than the (\d+) days? of slack$/, (m) => `waits on ${refName(m[1])}, whose ${m[2]}-day slip is more than its ${m[3]}-day buffer`],
    [/^blocked by red (T\d+); its slip of (\d+) days? fits in the (\d+) days? of slack$/, (m) => `waits on ${refName(m[1])}; its ${m[2]}-day slip still fits the ${m[3]}-day buffer`],
    [/^no update for (\d+) days \(Last update (\S+)\)$/, (m) => `no update for ${m[1]} days`],
  ];
  for (const [re, f] of rules) {
    const m = re.exec(detail);
    if (m) return { text: f(m), fallback: false };
  }
  return { text: ids(dates(detail)), fallback: true };
}

/** Why a launch date no longer holds, in plain English. */
export function plainBecause(because) {
  const m = /^(T\d+) on the (.+?) checklist ends on (\S+), after the review on (\S+)$/.exec(because);
  if (m) {
    const beta = /beta/i.test(m[2]) ? "Beta" : m[2];
    return { text: `${rowName(m[1])} is on the ${beta} checklist and won't be ready until ${pretty(m[3])}, after the review on ${pretty(m[4])}.`, fallback: false };
  }
  return { text: ids(dates(because)), fallback: true };
}

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

function checkInCard(ci) {
  return {
    type: "checkin",
    asOf: ci.asOf,
    rows: ci.attention.map((r) => {
      // Every reason the calculator gave, each reworded; none is dropped.
      const whys = r.reasons.map((x) => ({ raw: x, ...plainReason(x) }));
      return { task: r.task, name: rowName(r.task, r.name), risk: r.risk, label: r.label, why: whys.map((w) => cap(w.text)).join(" · "), reasons: whys };
    }),
    green: ci.counts.green ?? 0,
    dates: ci.dates.filter((d) => d.anchor === "EA").map((d) => {
      const b = d.because.length ? plainBecause(d.because[0]) : null;
      return { name: d.name, date: d.date, realistic: d.realistic, because: b?.text ?? null, fallback: b?.fallback ?? false };
    }),
  };
}

const stripIds = (s) => s.replace(/ \(T\d{2}\)/g, "");
const listOf = (xs) => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`);

/** The week 1 nudge, with its facts taken from the calculator's row for the slipping task. */
function nudgeBody(root, waiting) {
  const slip = daysBetween(root.due, root.forecast);
  const waits = listOf(waiting.map((r) => refName(r.task)));
  return `Hi Maya, ${refName(root.task)} is forecast for ${pretty(root.forecast)}, ${slip} days after its ${pretty(root.due)} due date. ${cap(waits)} ${waiting.length === 1 ? "is" : "are"} waiting on it. Could you pull it in, or tell me what would help?\n\nThanks, Dana`;
}
const move = (week, id) => E.WEEKS[week].moves.find((m) => m.id === id);
const daysBetween = (a, b) => Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / 86400000);

/** Everything the replay shows, for one choice in week 3 ("A" or "B"). */
export function conversation(choice = "A") {
  const plan = L.computeDues(RULES);
  const roles = new Set(plan.tasks.map((t) => t.seat)).size;
  const beta = plan.gates.find((g) => g.gate === "beta");
  const ga = plan.gates.find((g) => g.gate === "ga");

  // Week 1, as the calculator scores it before you act.
  const w1state = E.begin();
  const w1 = E.checkIn(w1state);
  const root = w1.attention.find((r) => r.reasons.some((x) => /^Forecast /.test(x)));
  const downstream = w1.attention.filter((r) => r !== root).length;
  const nudge = move(0, "nudge");
  // You send it; Maya replies. Week 2 happens off screen: you ask Priya to push pricing.
  const afterW1 = E.choose(w1state, "nudge").state;
  const w2state = E.next(afterW1);
  const w2esc = move(1, "escalate");
  const w3state = E.next(E.choose(w2state, "escalate").state);
  const w3 = E.checkIn(w3state);
  const ea3 = w3.dates.find((d) => d.anchor === "EA");
  const beta3 = beta.review_date;
  const A = E.choose(w3state, "date").result;
  const B = E.choose(w3state, "scope").result;
  const after = (r) => ({ red: r.after.counts.red ?? 0, amber: r.after.counts.amber ?? 0 });
  const ea = (r) => r.after.dates.find((d) => d.anchor === "EA");
  const fx = choice === "A" ? A : B;
  const newBeta = L.computeDues(E.choose(w3state, "date").state.rules).gates.find((g) => g.gate === "beta").review_date;

  const steps = [];
  steps.push({
    scene: "Setup",
    you: "set up a practice launch",
    agent: [
      { type: "text", text: `Let's set up Cobaltline Insights, a tier ${RULES.tier} launch. Early access is ${pretty(RULES.anchors.EA)} and general availability is ${pretty(RULES.anchors.GA)}. I'll use Steve's playbook and put a default owner on every task. You can change any of it later.` },
      { type: "plan", tasks: plan.tasks.length, roles, beta: beta.review_date, ga: ga.review_date },
    ],
    chips: ["approve plan-v1"],
  });
  steps.push({
    scene: "Setup",
    you: "approve plan-v1",
    agent: [{ type: "text", text: "Approved and loaded into your tracker. From now on, say “score this week” every Monday." }],
    chips: ["score this week"],
  });
  steps.push({
    scene: "Week 1",
    date: w1.asOf,
    you: "score this week",
    agent: [
      { type: "text", text: `One thing needs you this week: ${refName(root.task)} is running behind, and ${downstream} other task${downstream === 1 ? "" : "s"} wait${downstream === 1 ? "s" : ""} on it.` },
      { type: "checkin", ...checkInCard(w1) },
      { type: "text", text: "I drafted a nudge for Maya. Edit it if you like. I don't send anything." },
      { type: "draft", kind: "Nudge", to: nudge.draft.to, body: nudgeBody(root, w1.attention.filter((r) => r !== root)) },
    ],
    chips: ["I sent it to Maya"],
  });
  steps.push({
    scene: "Week 1",
    you: "I sent it to Maya",
    agent: [{ type: "text", text: "Noted. I'll check where it stands next Monday." }],
    between: [
      `Maya replied (made up): she'll have the review by ${pretty(nudge.edits.T08.Forecast)}.`,
      `Week 2, ${pretty(E.WEEKS[1].asOf)}, skipped ahead: pricing slipped ${daysBetween(plan.tasks.find((t) => t.task === "T04").due, E.WEEKS[1].edits.T04.Forecast)} days. You asked Priya to push, and the committee met ${pretty(w2esc.edits.T04.Forecast)}.`,
    ],
    chips: ["score this week"],
  });
  steps.push({
    scene: "Week 3",
    date: w3.asOf,
    you: "score this week",
    agent: [
      { type: "text", text: `Heads up: early access on ${pretty(ea3.date)} is ${ea3.realistic ? "still realistic" : "no longer realistic"}. The Beta review is in ${daysBetween(w3.asOf, beta3)} days.` },
      { type: "checkin", ...checkInCard(w3) },
      { type: "text", text: "Two ways to fix it. Neither changes anything until you approve." },
      {
        type: "options",
        options: [
          { key: "A", label: `Move early access a week, to ${pretty(ea(A).date)}`, detail: `${A.effects.rowChanges.length} task dates move, and the Beta review moves to ${pretty(newBeta)}. Afterwards: ${after(A).red} off track, ${after(A).amber} at risk.` },
          { key: "B", label: "Run early access on recorded demos", detail: `The live demo environment leaves the plan, and early access stays ${pretty(ea(B).date)}. Afterwards: ${after(B).red} off track, ${after(B).amber} at risk. Needs Priya's sign-off; I can't approve that myself.` },
        ],
      },
    ],
    chips: ["Go with A", "Go with B"],
    branch: true,
  });
  if (choice === "A") {
    steps.push({
      scene: "Week 3",
      you: `Go with A: move early access to ${pretty(ea(A).date)}`,
      agent: [
        { type: "replan", moved: A.effects.rowChanges.length, ea: ea(A).date, realistic: ea(A).realistic, red: after(A).red, amber: after(A).amber, beta: newBeta },
        { type: "text", text: "I drafted the change notice for the team. Nothing in your tracker changes until you approve." },
        { type: "draft", kind: "Change notice", to: "Everyone on the launch", body: `Hi all, the demo environment won't be ready in time for the Beta review, so early access moves from ${pretty(RULES.anchors.EA)} to ${pretty(ea(A).date)}. ${A.effects.rowChanges.length} task dates move with it, and the Beta review is now ${pretty(newBeta)}. Your new dates are in the tracker.\n\nThanks, Dana` },
      ],
      chips: ["approve plan-v2"],
    });
    steps.push({ scene: "Week 3", you: "approve plan-v2", agent: [{ type: "text", text: "Done. Your tracker has the new dates. Send the change notice when you're ready." }], chips: [] });
  } else {
    const req = move(2, "scope");
    // Everyone the waiver request names must say yes before the plan changes.
    const approvers = [...req.draft.to.matchAll(/(\w+) \(/g)].map((m) => m[1]);
    const approversText = listOf(approvers);
    steps.push({
      scene: "Week 3",
      you: "Go with B: run early access on recorded demos",
      agent: [
        { type: "replan", moved: 0, dropped: rowName("T11"), ea: ea(B).date, realistic: ea(B).realistic, red: after(B).red, amber: after(B).amber },
        { type: "text", text: `Dropping a task needs sign-off from ${approversText}, so I drafted the request. I can't approve it myself.` },
        { type: "draft", kind: "Waiver request", to: req.draft.to, body: stripIds(req.draft.body) },
      ],
      chips: [`${approversText} said yes: approve plan-v2`],
    });
    steps.push({ scene: "Week 3", you: `${approversText} said yes: approve plan-v2`, agent: [{ type: "text", text: `Done. The live demo is out of the plan, and early access on ${pretty(ea(B).date)} still holds.` }], chips: [] });
  }
  const drafted = steps.flatMap((s) => s.agent).filter((b) => b.type === "draft").length;
  steps.push({
    scene: "Done",
    you: null,
    agent: [{
      type: "recap",
      items: [
        `Caught ${refName(root.task)} slipping the week it happened, and the ${downstream} tasks waiting on it.`,
        `Warned you early access wouldn't hold ${daysBetween(w3.asOf, beta3)} days before the Beta review, and said why.`,
        `Worked out what changes if you ${choice === "A" ? "move the date" : "cut the live demo"}, before anything changed.`,
        `Drafted ${drafted} messages. You sent them.`,
      ],
      also: "It also prepares the go/no-go packet for each review, and runs the retro after launch.",
    }],
    chips: [],
  });
  return { steps, choice, facts: { w1, w3, A, B, downstream, roles, beta: beta.review_date, ga: ga.review_date, newBeta, fx } };
}

/** Everything a visitor reads in a conversation, as plain strings (for the tests). */
export function visibleText(conv) {
  const out = [];
  for (const s of conv.steps) {
    if (s.you) out.push(s.you);
    out.push(...(s.between ?? []), ...(s.chips ?? []));
    for (const b of s.agent) {
      if (b.type === "text") out.push(b.text);
      if (b.type === "draft") out.push(b.kind, b.to, b.body);
      if (b.type === "checkin") out.push(...b.rows.flatMap((r) => [r.name, r.label, r.why]), ...b.dates.map((d) => `${d.name} ${d.because ?? ""}`));
      if (b.type === "options") out.push(...b.options.flatMap((o) => [o.label, o.detail]));
      if (b.type === "recap") out.push(...b.items, b.also);
    }
  }
  return out;
}
