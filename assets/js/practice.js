// The practice launch screens. Renders what practice-engine.mjs returns; it
// never works out a score or a colour itself. Everything shown is made-up data,
// and every screen says so. Nothing leaves the browser: no network, no sending.
import * as E from "./practice-engine.mjs";

const root = document.getElementById("practice-app");
let state = null;
let result = null;

function h(tag, attrs, ...kids) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs ?? {})) {
    if (v === false || v == null) continue;
    if (k === "class") n.className = v;
    else if (k.startsWith("on")) n.addEventListener(k.slice(2), v);
    else n.setAttribute(k, v === true ? "" : v);
  }
  for (const kid of kids.flat()) if (kid != null && kid !== false) n.append(kid.nodeType ? kid : document.createTextNode(String(kid)));
  return n;
}

const tag = (risk, label) => h("span", { class: `tag ${E.CLASS[risk] ?? ""}` }, label ?? E.LABEL[risk]);

function show(...screens) {
  root.replaceChildren(...screens);
  const heading = root.querySelector("[data-focus]");
  if (heading) {
    heading.setAttribute("tabindex", "-1");
    heading.focus({ preventScroll: false });
  }
}

function copyButton(getText) {
  const status = h("span", { class: "copied", role: "status", "aria-live": "polite" });
  const btn = h("button", {
    class: "btn small",
    type: "button",
    onclick: async () => {
      try {
        await navigator.clipboard.writeText(getText());
        status.textContent = "Copied.";
      } catch (e) {
        status.textContent = "Select the text above and copy it.";
      }
    },
  }, "Copy");
  return h("div", { class: "copyrow" }, btn, status);
}

// ---------- the check-in ----------

function reasonList(r) {
  return h("small", {}, r.reasons.join(" · "));
}

function checkInPanel(ci, { changed = [], title = "This week's check-in" } = {}) {
  const moved = new Set(changed.map((c) => c.task));
  const rows = ci.attention.map((r) =>
    h("tr", { class: moved.has(r.task) ? "changed" : "" },
      h("td", {}, h("span", { class: "tid" }, r.task), " ", r.name, reasonList(r)),
      h("td", {}, r.seat),
      h("td", {}, tag(r.risk))));
  const rest = ci.counts.green;
  const lines = ci.dates.map((d) => {
    const ok = d.realistic;
    return h("div", { class: `verdict${ok ? "" : " warn"}` },
      h("b", {}, `${d.name} ${E.pretty(d.date)}: ${ok ? "still realistic" : "no longer realistic"}`),
      ok ? "" : d.because.join(" "));
  });
  return h("div", { class: "panel" },
    h("div", { class: "top" }, h("span", {}, title), h("span", { class: "mono nocase" }, E.pretty(ci.asOf))),
    ci.attention.length
      ? h("table", {},
          h("thead", {}, h("tr", {}, h("th", { scope: "col" }, "Task"), h("th", { scope: "col" }, "Team"), h("th", { scope: "col" }, "Status"))),
          h("tbody", {}, rows))
      : h("p", { class: "allgood" }, "Nothing is off track or at risk."),
    h("p", { class: "restnote" }, `${rest} other task${rest === 1 ? "" : "s"} on track.`),
    lines,
    h("p", { class: "practice-label" }, "Practice launch: made-up data, scored by the agent's real rules."));
}

// ---------- screens ----------

function intro() {
  show(h("div", { class: "panel intro" },
    h("div", { class: "top" }, h("span", {}, "Practice launch"), h("span", { class: "mono nocase" }, "made-up data")),
    h("div", { class: "event" },
      h("div", { class: "mono" }, "Cobaltline Analytics"),
      h("h2", { "data-focus": true }, "You're Dana, the launch lead."),
      h("p", { class: "sub" }, "Cobaltline Insights goes into early access on Apr 27 and general availability on Jun 22. It's Mar 22, and there are four weeks until the Beta review."),
      h("p", { class: "sub" }, "Each week something goes wrong. You pick a move. The agent re-scores the launch with the same rules it uses on a real one, and drafts the message. You review and send it."),
      h("div", { class: "actions" }, h("button", { class: "btn primary", type: "button", "data-start": true, onclick: start }, "Start the practice launch")))));
}

function start() {
  state = E.begin();
  result = null;
  week();
}

function progress(ev) {
  return h("div", { class: "progress", role: "img", "aria-label": `Week ${ev.week} of ${ev.weeks}` },
    Array.from({ length: ev.weeks }, (_, i) => h("i", { class: i < ev.week ? "d" : "" })));
}

function week() {
  const ev = E.event(state);
  const ci = E.checkIn(state);
  const left = h("div", { class: "panel" },
    h("div", { class: "top" }, h("span", {}, `Week ${ev.week} of ${ev.weeks}`), progress(ev)),
    h("div", { class: "event" },
      h("div", { class: "mono" }, `Practice launch · Cobaltline Analytics · ${E.pretty(ev.asOf)}`),
      h("h2", { class: "h3", "data-focus": true }, ev.title),
      h("p", { class: "eventbody" }, ev.body),
      h("div", { class: "choices", role: "group", "aria-label": "Your move" },
        E.moves(state).map((m) => h("button", { class: "choice", type: "button", "data-move": m.id, onclick: () => pick(m.id) },
          h("span", { class: "kind" }, m.kind), h("b", {}, m.label), h("span", {}, m.hint))))));
  show(h("div", { class: "game" }, left, checkInPanel(ci)));
}

function pick(id) {
  const out = E.choose(state, id);
  state = out.state;
  result = out.result;
  const ev = { week: state.week + 1, weeks: E.WEEKS.length };
  const last = state.week === E.WEEKS.length - 1;
  const r = result;
  const parts = [];
  parts.push(h("div", { class: "mono" }, "You chose"));
  parts.push(h("h2", { class: "h3", "data-focus": true }, `${r.move.kind}: ${r.move.label}`));
  if (r.reply) parts.push(h("p", { class: "reply" }, r.reply));
  if (r.effects) {
    const first = r.effects.text.split("\n").slice(1, 3).filter((l) => !/^Launch dates stay/.test(l)).join(" ");
    parts.push(h("p", { class: "fx" }, h("b", {}, "The agent's re-plan: "), first || "No dates move."));
  }
  parts.push(r.changes.length
    ? h("div", { class: "changes" }, h("b", {}, "What changed at the check-in"),
        h("ul", {}, r.changes.map((c) => h("li", {}, h("span", { class: "tid" }, c.task), ` ${c.name}: ${c.from} → ${c.to}`))))
    : h("p", { class: "fx" }, h("b", {}, "What changed at the check-in: "), "nothing yet. The same problems are still there next week."));
  if (r.draft) {
    const text = r.draft.body;
    parts.push(h("div", { class: "draft" },
      h("div", { class: "draftbar" }, h("b", {}, `Draft ${r.draft.kind.toLowerCase()}`), h("span", {}, `To: ${r.draft.to}`)),
      h("pre", { tabindex: "0", "aria-label": "Draft message" }, text),
      h("p", { class: "practice-label" }, "Draft: you review, you send. The agent doesn't send anything."),
      copyButton(() => text)));
  }
  parts.push(h("div", { class: "actions" }, h("button", { class: "btn primary", type: "button", "data-next": true, onclick: advance }, last ? "See the result" : "Next week →")));
  const left = h("div", { class: "panel" },
    h("div", { class: "top" }, h("span", {}, `Week ${ev.week} of ${ev.weeks}`), progress(ev)),
    h("div", { class: "event" }, parts));
  show(h("div", { class: "game" }, left, checkInPanel(r.after, { changed: r.changes, title: "Check-in after your move" })));
}

function advance() {
  state = E.next(state);
  if (state.phase === "end") finish();
  else week();
}

function finish() {
  const end = E.ending(state);
  const share = end.shareText + `\nTry it yourself: ${new URL("./", location.href).href}`;
  show(h("div", { class: "panel result" },
    h("div", { class: "top" }, h("span", {}, "Practice launch result"), h("span", { class: "mono nocase" }, "made-up data")),
    h("div", { class: "event" },
      h("div", { class: "mono" }, "Going into the Beta review"),
      h("h2", { "data-focus": true }, `${end.headline}.`),
      end.ea.realistic ? "" : h("p", { class: "fx" }, end.ea.because.join(" ")),
      h("p", { class: "fx" }, `${end.counts.red ?? 0} off track, ${end.counts.amber ?? 0} at risk, ${end.counts.green ?? 0} on track.`),
      end.attention.length ? h("ul", { class: "left" }, end.attention.map((r) => h("li", {}, tag(r.risk), ` ${r.name}`))) : "",
      h("p", { class: "fx" }, h("b", {}, "Your moves: "), `${end.usedText}.`),
      h("pre", { class: "share", tabindex: "0", "aria-label": "Result you can share" }, share),
      copyButton(() => share),
      h("p", { class: "after" }, "On a real launch, the agent does this every week, on your tracker and your dates. It drafts; you send."),
      h("div", { class: "actions" },
        h("a", { class: "btn dark", href: "setup.html" }, "Get the agent →"),
        h("a", { class: "btn", href: "#updates" }, "Get the newsletter"),
        h("button", { class: "btn", type: "button", "data-restart": true, onclick: start }, "Play again")))));
}

intro();
