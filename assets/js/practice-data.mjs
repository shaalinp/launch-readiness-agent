// The practice launch's story: four weeks, an event each, and the moves a
// visitor can pick. Everything here is made up (Cobaltline Analytics, its
// people and their replies). What the moves DO is never typed in here as a
// score: a move is a change to the tracker (a forecast, an owner, an update
// date) or a re-plan option that the agent's own calculator evaluates.
//
// A move is one of:
//   forecast / touch / owner   plain tracker edits (a made-up owner reply)
//   option                     a re-plan the calculator's effects() evaluates
//                              (a new date, a moved launch date, or a task
//                              dropped from scope)
//   neither                    nothing changes: waiting a week
//
// No sentence in this file may use the word "late": a task is off track when
// the calculator says so, which is often before anything is past due.

export const PERSON = "Dana";
export const COMPANY = "Cobaltline Analytics";
export const PRODUCT = "Cobaltline Insights";
export const APPROVER = "Priya, your executive sponsor";

export const KINDS = {
  nudge: "Nudge",
  date: "Move a date",
  scope: "Cut scope",
  escalate: "Escalate",
  wait: "Wait a week",
};

/** How a count of moves reads in the result: [one, many]. */
export const NOUNS = {
  nudge: ["nudge", "nudges"],
  date: ["date move", "date moves"],
  scope: ["scope cut", "scope cuts"],
  escalate: ["escalation", "escalations"],
  wait: ["week of waiting", "weeks of waiting"],
};

export const WEEKS = [
  {
    asOf: "2027-03-22",
    title: "Legal is behind",
    body: "Maya in Legal says the claims and terms review will take until Apr 8, not Mar 30. The early-access terms and your customer list are waiting on it.",
    edits: { T08: { Forecast: "2027-04-08" } },
    moves: [
      {
        id: "nudge",
        label: "Nudge Maya",
        hint: "The agent drafts the message; you send it.",
        reply: "Maya replies (made up): “I can get it to you by Apr 5.”",
        edits: { T08: { Forecast: "2027-04-05" } },
        draft: {
          kind: "Nudge",
          to: "Maya (Legal)",
          body: "Hi Maya, the claims and terms review (T08) is forecast for Apr 8, nine days after its Mar 30 due date. The early-access terms (T09) and the customer list (T13) are waiting on it. Could you pull it in, or tell me what would help?\n\nThanks, Dana",
        },
      },
      {
        id: "date",
        label: "Move the early-access terms to Apr 13",
        hint: "Re-plan, and see what moves with it.",
        option: { dues: [{ task: "T09", due: "2027-04-13" }], reason: "Claims review is running behind" },
        draft: {
          kind: "Change notice",
          to: "Legal, Customer success",
          intro: "Hi all, because the claims and terms review is running behind, I'm proposing to move the early-access terms (T09) to Apr 13. Here is what that changes:",
        },
      },
      {
        id: "scope",
        label: "Skip the separate early-access terms",
        hint: "Early-access customers sign the standard terms. Needs sign-off.",
        reply: "Priya approves (made up). The agent can't grant this itself.",
        option: { drop_tasks: [{ task: "T09", reason: "Early-access customers sign the standard terms" }], reason: "Protect the early-access date" },
        draft: {
          kind: "Waiver request",
          to: "Priya (sponsor), Maya (Legal)",
          body: "Hi Priya, to protect the early-access date I'd like to drop the separate early-access terms (T09) and use the standard terms instead. I can't approve this myself: it needs your OK and Maya's. If you agree, reply and I'll re-plan.\n\nThanks, Dana",
        },
      },
      {
        id: "escalate",
        label: "Ask Priya to push Legal",
        hint: "The agent drafts a status note for your sponsor.",
        reply: "Priya talks to Legal's head (made up). The review is now forecast for Apr 1.",
        edits: { T08: { Forecast: "2027-04-01" } },
        draft: {
          kind: "Status note",
          to: "Priya (sponsor)",
          body: "Hi Priya, status on Cobaltline Insights: the claims and terms review (T08) is forecast for Apr 8 against a Mar 30 due date. The early-access terms (T09) are off track because of it, and the customer list (T13) is at risk. Could you ask Legal's head to prioritize T08 this week?\n\nThanks, Dana",
        },
      },
      { id: "wait" },
    ],
  },
  {
    asOf: "2027-03-29",
    title: "Pricing slips 10 days",
    body: "The pricing committee won't meet until Apr 9. Billing and the sales pricing slide both wait on pricing approval.",
    edits: { T04: { Forecast: "2027-04-09" } },
    moves: [
      {
        id: "nudge",
        label: "Nudge Dev",
        hint: "The agent drafts the message; you send it.",
        reply: "Dev replies (made up): “Apr 6, if the committee agrees.”",
        edits: { T04: { Forecast: "2027-04-06" } },
        draft: {
          kind: "Nudge",
          to: "Dev (Pricing and packaging)",
          body: "Hi Dev, pricing approval (T04) is forecast for Apr 9, ten days after its Mar 30 due date. Billing (T06) and the sales pricing slide (T07) both wait on it. Is there any way to get it in front of the committee sooner?\n\nThanks, Dana",
        },
      },
      {
        id: "date",
        label: "Move pricing approval to Apr 9",
        hint: "Re-plan, and see what moves with it.",
        option: { dues: [{ task: "T04", due: "2027-04-09" }], reason: "Pricing committee meets Apr 9" },
        draft: {
          kind: "Change notice",
          to: "Pricing, Product marketing, Product",
          intro: "Hi all, the pricing committee meets on Apr 9, so I'm proposing to move pricing approval (T04) to that date. Here is what that changes:",
        },
      },
      {
        id: "scope",
        label: "Drop the discount guidance slide",
        hint: "Sales uses the price list instead. Needs sign-off.",
        reply: "Priya approves (made up). The agent can't grant this itself.",
        option: { drop_tasks: [{ task: "T07", reason: "Sales uses the price list at early access" }], reason: "Take pressure off pricing" },
        draft: {
          kind: "Waiver request",
          to: "Priya (sponsor)",
          body: "Hi Priya, with pricing running ten days behind, I'd like to drop the sales pricing slide and discount guidance (T07) for early access and have sales work from the price list. I can't approve this myself: it needs your OK. If you agree, reply and I'll re-plan.\n\nThanks, Dana",
        },
      },
      {
        id: "escalate",
        label: "Ask Priya to convene the committee early",
        hint: "The agent drafts a status note for your sponsor.",
        reply: "Priya gets the committee to meet Apr 2 (made up).",
        edits: { T04: { Forecast: "2027-04-02" } },
        draft: {
          kind: "Status note",
          to: "Priya (sponsor)",
          body: "Hi Priya, status on Cobaltline Insights: pricing approval (T04) is forecast for Apr 9 against a Mar 30 due date, and billing (T06) and the sales pricing slide (T07) are at risk because of it. Could you ask the pricing committee to meet this week or next?\n\nThanks, Dana",
        },
      },
      { id: "wait" },
    ],
  },
  {
    asOf: "2027-04-05",
    title: "The demo environment was wiped",
    body: "Jo in Sales engineering says staging was wiped by mistake and the demo environment won't be back until Apr 20. It's on the Beta checklist, and the Beta review is Apr 13.",
    edits: { T11: { Forecast: "2027-04-20" } },
    moves: [
      {
        id: "nudge",
        label: "Nudge Jo",
        hint: "The agent drafts the message; you send it.",
        reply: "Jo replies (made up): “Best I can do is Apr 16.”",
        edits: { T11: { Forecast: "2027-04-16" } },
        draft: {
          kind: "Nudge",
          to: "Jo (Sales engineering)",
          body: "Hi Jo, the demo environment (T11) is forecast for Apr 20. It's on the Beta checklist, and the Beta review is Apr 13. Can you get a working demo sooner, even a partial one?\n\nThanks, Dana",
        },
      },
      {
        id: "date",
        label: "Move early access a week, to May 4",
        hint: "Re-plan the launch date, and see what moves with it.",
        option: { anchors: { EA: "2027-05-04" }, reason: "Demo environment won't be ready for the Beta review" },
        draft: {
          kind: "Change notice",
          to: "Everyone on the launch",
          intro: "Hi all, the demo environment won't be ready in time for the Beta review, so I'm proposing to move early access from Apr 27 to May 4. Here is what that changes:",
        },
      },
      {
        id: "scope",
        label: "Run early access on recorded demos",
        hint: "Drop the live demo environment. Needs sign-off.",
        reply: "Priya approves (made up). The agent can't grant this itself.",
        option: { drop_tasks: [{ task: "T11", reason: "Early access runs on recorded demos" }], reason: "Keep the early-access date" },
        draft: {
          kind: "Waiver request",
          to: "Priya (sponsor), Jo (Sales engineering)",
          body: "Hi Priya, to keep the early-access date I'd like to drop the live demo environment (T11) and run early access on recorded demos. I can't approve this myself: it needs your OK and Jo's. If you agree, reply and I'll re-plan.\n\nThanks, Dana",
        },
      },
      {
        id: "escalate",
        label: "Ask Priya for engineering help",
        hint: "The agent drafts a status note for your sponsor.",
        reply: "Priya gets two engineers assigned (made up). The demo is now forecast for Apr 14.",
        edits: { T11: { Forecast: "2027-04-14" } },
        draft: {
          kind: "Status note",
          to: "Priya (sponsor)",
          body: "Hi Priya, status on Cobaltline Insights: the demo environment (T11) was wiped and is forecast for Apr 20. It's on the Beta checklist and the Beta review is Apr 13, so early access is at risk. Could you ask engineering for two people this week?\n\nThanks, Dana",
        },
      },
      { id: "wait" },
    ],
  },
  {
    asOf: "2027-04-12",
    title: "An owner left",
    body: "The early-access customer list lost its owner. Sam is covering, but nobody has updated it for 21 days, and the Beta review is coming up.",
    edits: { T13: { "Last update": "2027-03-22", Owner: "unowned" } },
    moves: [
      {
        id: "nudge",
        label: "Ask Sam to confirm where it stands",
        hint: "The agent drafts the message; you send it.",
        reply: "Sam replies (made up): “The invites are on plan.”",
        edits: { T13: { "Last update": "@asOf", Owner: "Sam" } },
        draft: {
          kind: "Nudge",
          to: "Sam (Customer success)",
          body: "Hi Sam, thanks for covering the early-access customer list (T13). There hasn't been an update in three weeks and the Beta review is coming up. Can you tell me where the list and the invites stand, and what you need?\n\nThanks, Dana",
        },
      },
      {
        id: "date",
        label: "Move the customer list to Apr 20",
        hint: "Re-plan, and see what moves with it.",
        option: { dues: [{ task: "T13", due: "2027-04-20" }], reason: "Owner left" },
        draft: {
          kind: "Change notice",
          to: "Customer success",
          intro: "Hi all, with the customer list (T13) missing its owner, I'm proposing to move it to Apr 20. Here is what that changes:",
        },
      },
      {
        id: "scope",
        label: "Start with five design partners",
        hint: "Defer the full invite list. Needs sign-off.",
        reply: "Priya approves (made up). The agent can't grant this itself.",
        option: { drop_tasks: [{ task: "T13", reason: "Early access starts with five design partners" }], reason: "Owner left" },
        draft: {
          kind: "Waiver request",
          to: "Priya (sponsor)",
          body: "Hi Priya, the early-access customer list (T13) has lost its owner. I'd like to start early access with five design partners I already know, and defer the full invite list. I can't approve this myself: it needs your OK. If you agree, reply and I'll re-plan.\n\nThanks, Dana",
        },
      },
      {
        id: "escalate",
        label: "Ask Priya to name an owner",
        hint: "The agent drafts a status note for your sponsor.",
        reply: "Priya names Alex as the owner (made up).",
        edits: { T13: { "Last update": "@asOf", Owner: "Alex" } },
        draft: {
          kind: "Status note",
          to: "Priya (sponsor)",
          body: "Hi Priya, status on Cobaltline Insights: the early-access customer list (T13) lost its owner and has had no update in three weeks. The Beta review is coming up. Could you name an owner today?\n\nThanks, Dana",
        },
      },
      { id: "wait" },
    ],
  },
];
