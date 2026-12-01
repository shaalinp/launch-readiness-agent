// The practice launch, as a chat replay. Renders what chat-script.mjs returns;
// it never works out a score itself. The visitor taps suggested replies; the
// agent's answers are pre-written, and every number comes from the agent's
// calculator. Nothing leaves the browser: no network, no sending.
import { conversation } from "./chat-script.mjs";
import { CLASS, pretty } from "./practice-engine.mjs";

const app = document.getElementById("chat-app");
const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const SCENES = ["Setup", "Week 1", "Week 3", "Done"];
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

let conv;
let idx;
let busy;
let skipping;
let wantFocus = false;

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

const wait = (ms) => (skipping || reduced ? Promise.resolve() : new Promise((r) => setTimeout(r, ms)));
const day = (iso) => `${DAYS[new Date(`${iso}T12:00:00Z`).getUTCDay()]}, ${pretty(iso)}`;
const tag = (risk, label) => h("span", { class: `tag ${CLASS[risk] ?? ""}` }, label);

let log;
let chips;
let progress;

function copyButton(text) {
  const status = h("span", { class: "copied", role: "status" });
  return h("div", { class: "copyrow" },
    h("button", {
      class: "btn small", type: "button",
      onclick: async () => {
        try { await navigator.clipboard.writeText(text); status.textContent = "Copied."; } catch (e) { status.textContent = "Select the text and copy it."; }
      },
    }, "Copy"),
    status);
}

function card(b) {
  switch (b.type) {
    case "text":
      return h("p", {}, b.text);
    case "plan":
      return h("div", { class: "ccard" },
        h("div", { class: "ccard-top" }, h("b", {}, "Plan v1"), h("span", {}, "draft until you approve")),
        h("p", {}, `${b.tasks} tasks across ${b.roles} roles. Every task has one owner and a date counted back from your launch dates.`),
        h("p", { class: "muted" }, `Beta review ${pretty(b.beta)} · GA review ${pretty(b.ga)}`));
    case "checkin":
      return h("div", { class: "ccard" },
        h("div", { class: "ccard-top" }, h("b", {}, "This week's check-in"), h("span", {}, day(b.asOf))),
        h("ul", { class: "crows" }, b.rows.map((r) => h("li", {}, h("div", {}, h("b", {}, r.name), h("small", {}, r.why)), tag(r.risk, r.label)))),
        h("p", { class: "muted" }, `${b.green} other tasks on track.`),
        b.dates.map((d) => h("div", { class: `verdict${d.realistic ? "" : " warn"}` },
          h("b", {}, `${d.name} ${pretty(d.date)}: ${d.realistic ? "still realistic" : "no longer realistic"}`), d.realistic ? "" : d.because)));
    case "draft":
      return h("div", { class: "ccard draft-card" },
        h("div", { class: "ccard-top" }, h("b", {}, `Draft ${b.kind.toLowerCase()}`), h("span", {}, `To: ${b.to}`)),
        h("pre", { tabindex: "0", "aria-label": `Draft ${b.kind.toLowerCase()}` }, b.body),
        h("p", { class: "muted" }, "Draft: you review, you send. The agent doesn't send anything."),
        copyButton(b.body));
    case "options":
      return h("ol", { class: "copts" }, b.options.map((o) => h("li", {}, h("b", {}, `${o.key}. ${o.label}`), h("small", {}, o.detail))));
    case "replan":
      return h("div", { class: "ccard" },
        h("div", { class: "ccard-top" }, h("b", {}, "Plan v2"), h("span", {}, "proposed, not applied yet")),
        b.dropped
          ? h("p", {}, `${b.dropped} leaves the plan. Early access stays ${pretty(b.ea)}${b.realistic ? ", and it holds again" : ""}.`)
          : h("p", {}, `Early access moves to ${pretty(b.ea)}. ${b.moved} task dates move with it, and the Beta review is now ${pretty(b.beta)}.`),
        h("p", { class: "muted" }, `After this change: ${b.red} off track, ${b.amber} at risk.`));
    case "recap":
      return h("div", { class: "ccard recap" },
        h("h2", { class: "h3", "data-focus": true }, "What the agent did across three Mondays"),
        h("ul", {}, b.items.map((i) => h("li", {}, i))),
        h("p", { class: "muted" }, b.also),
        h("div", { class: "actions" },
          h("a", { class: "btn dark", href: "setup.html" }, "Get the agent →"),
          h("a", { class: "btn", href: "#updates" }, "Get the newsletter"),
          h("button", { class: "btn", type: "button", "data-replay": true, onclick: start }, "Replay")),
        h("p", { class: "muted" }, "On your real launch it does this every Monday, on your tracker and your dates. It takes about 15 minutes to set up."));
    default:
      return null;
  }
}

function setScene(scene) {
  for (const li of progress.children) li.classList.toggle("on", li.dataset.scene === scene);
  const i = SCENES.indexOf(scene);
  for (const li of progress.children) li.classList.toggle("done", SCENES.indexOf(li.dataset.scene) < i);
}

function keepInView() {
  if (skipping) return;
  const target = chips.childElementCount ? chips : log.lastElementChild;
  if (target) target.scrollIntoView({ block: "nearest", behavior: reduced ? "auto" : "smooth" });
}

async function agentSays(blocks) {
  for (const b of blocks) {
    const typing = h("div", { class: "msg agent typing", "aria-hidden": "true" }, h("span", {}), h("span", {}), h("span", {}));
    log.append(typing);
    keepInView();
    await wait(b.type === "text" ? 450 : 650);
    typing.remove();
    log.append(h("div", { class: "msg agent" }, h("div", { class: "who", "aria-hidden": "true" }, "LR"), h("div", { class: "body" }, card(b))));
    keepInView();
  }
}

function showChips(labels, onPick) {
  const hadFocus = wantFocus || chips.contains(document.activeElement);
  wantFocus = false;
  chips.replaceChildren(...labels.map((l, i) => h("button", { class: `chip${i === 0 ? " primary" : ""}`, type: "button", onclick: () => onPick(l) }, l)));
  // Someone moving through by keyboard keeps their place: focus goes to the next reply.
  if (hadFocus && chips.firstElementChild) chips.firstElementChild.focus({ preventScroll: true });
  keepInView();
}

async function play(i) {
  if (busy) return;
  busy = true;
  // A tapped reply disappears; park focus on the reply area so it doesn't fall back to the top of the page.
  if (chips.contains(document.activeElement)) {
    wantFocus = true;
    chips.focus({ preventScroll: true });
  }
  chips.replaceChildren();
  const s = conv.steps[i];
  setScene(s.scene);
  if (s.date) log.append(h("div", { class: "cdivider" }, day(s.date)));
  if (s.you) log.append(h("div", { class: "msg you" }, h("div", { class: "body" }, s.you)));
  await agentSays(s.agent);
  for (const n of s.between ?? []) {
    await wait(350);
    log.append(h("div", { class: "cnote" }, n));
  }
  idx = i;
  busy = false;
  nextChips();
}

function nextChips() {
  const s = conv.steps[idx];
  const next = conv.steps[idx + 1];
  if (!next) {
    chips.replaceChildren();
    skipLink.hidden = true;
    const focus = log.querySelector("[data-focus]");
    if (focus && !skipping) { focus.setAttribute("tabindex", "-1"); focus.focus({ preventScroll: true }); }
    return;
  }
  if (s.branch) {
    showChips(s.chips, (label) => {
      conv = conversation(label.endsWith("B") ? "B" : "A");
      play(idx + 1);
    });
  } else if (!next.you) {
    play(idx + 1);
  } else {
    showChips([next.you], () => play(idx + 1));
  }
}

async function skip() {
  if (busy) return;
  skipping = true;
  while (conv.steps[idx + 1]) await play(idx + 1);
  skipping = false;
  keepInView();
  const recap = log.querySelector(".recap");
  if (recap) recap.scrollIntoView({ block: "start" });
  // The Skip button is gone now; put focus on the result so a keyboard user isn't stranded.
  const focus = log.querySelector("[data-focus]");
  if (focus) { focus.setAttribute("tabindex", "-1"); focus.focus({ preventScroll: true }); }
}

let skipLink;

function start() {
  conv = conversation("A");
  idx = -1;
  busy = false;
  skipping = false;
  progress = h("ol", { class: "cprogress", "aria-label": "Where you are" }, SCENES.map((s) => h("li", { "data-scene": s }, s)));
  log = h("div", { class: "clog", role: "log", "aria-live": "polite", "aria-label": "Conversation with the agent" });
  chips = h("div", { class: "cchips", role: "group", "aria-label": "Suggested reply", tabindex: "-1" });
  skipLink = h("button", { class: "cskip", type: "button", "data-skip": true, onclick: skip }, "Skip to the result");
  app.replaceChildren(
    h("div", { class: "chat-head" }, h("span", { class: "dots", "aria-hidden": "true" }, h("i", {}), h("i", {}), h("i", {})), h("b", {}, "Launch Readiness Agent"), h("span", { class: "mono nocase" }, "practice launch")),
    h("p", { class: "chat-label" }, "A replay on a made-up company. The agent's answers are pre-written; every score and date comes from its real calculator."),
    progress,
    log,
    h("div", { class: "cfoot" }, chips, skipLink));
  log.append(h("div", { class: "msg agent" }, h("div", { class: "who", "aria-hidden": "true" }, "LR"),
    h("div", { class: "body" }, h("p", {}, "This is a one-minute replay of the agent on a sample launch. Tap the suggested reply to move it along."))));
  setScene("Setup");
  showChips([conv.steps[0].you], () => play(0));
}

start();
