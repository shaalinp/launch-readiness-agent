# When something is stuck

## Decision record at: Approve the launch plan, once
Write each decision to `launches/<cycle>/decisions/approve-plan.md`.
## Who can answer: Approve the launch plan, once
Who can answer: Launch lead.
Anyone else: Claude does not accept their answer and names who can.
Identity here is taken from what the person says in Claude Code, not verified. There is no sign-in behind it.
When they answer, report `GATE approve-plan approved|sent-back|skipped|waiting|wrong-approver` on its own line, the outcome only (see Run log in CLAUDE.md).

## Launch lead has not replied at: Approve the launch plan, once
Nothing in this folder keeps time or can reach Launch lead on its own. Ask once in the same place: what you are waiting for and from whom. Then stop. When they answer, go on from this gate. Do not skip this diamond.

## Good enough at: Approve the launch plan, once
The tasks match the tier, each task has one owner, and the dates and dependencies are acceptable.
That is Launch lead's call, not yours. Do not approve on their behalf.

## Rework at: Approve the launch plan, once
They comment in the same place. Revise. Same session, new turn. Do not start a new artifact.

## Decision record at: Launch lead approves what goes out, each week
Write each decision to `launches/<cycle>/decisions/approve-send.md`.
## Who can answer: Launch lead approves what goes out, each week
Who can answer: Launch lead.
Anyone else: Claude does not accept their answer and names who can.
Identity here is taken from what the person says in Claude Code, not verified. There is no sign-in behind it.
When they answer, report `GATE approve-send approved|sent-back|skipped|waiting|wrong-approver` on its own line, the outcome only (see Run log in CLAUDE.md).

## Launch lead has not replied at: Launch lead approves what goes out, each week
Nothing in this folder keeps time or can reach Launch lead on its own. Ask once in the same place: what you are waiting for and from whom. Then stop. When they answer, go on from this gate. Do not skip this diamond.

## Good enough at: Launch lead approves what goes out, each week
Each nudge, escalation, and the report is accurate, and anything that should be skipped is skipped.
That is Launch lead's call, not yours. Do not approve on their behalf.

## Rework at: Launch lead approves what goes out, each week
They comment in the same place. Revise. Same session, new turn. Do not start a new artifact.

## Numbered drafts at: Launch lead approves what goes out, each week
Each draft is its own question, with complete-answer buttons: send, edit, or skip, by number.
An edit is a separate question. It does not change the approval.
Read the draft back before it is sent.
The latest complete answer from Launch lead wins. An earlier partial answer does not.
Partial approval of interdependent drafts is refused: approve the set, or send none of them.

## Decision record at: Decide go, go with conditions, or no-go
Write each decision to Launch history (`history/launch-history.jsonl`), entry type `gate-decision`. On a live launch the entry is the `history` of a write transaction, never appended by hand (CLAUDE.md, "Live writes"); a practice launch's goes to Practice history (`history/practice-history.jsonl`).
## Who can answer: Decide go, go with conditions, or no-go
Who can answer: Launch lead or Exec sponsor.
Anyone else: Claude does not accept their answer and names who can.
Identity here is taken from what the person says in Claude Code, not verified. There is no sign-in behind it.
When they answer, report `GATE decide-gate approved|sent-back|skipped|waiting|wrong-approver` on its own line, the outcome only (see Run log in CLAUDE.md).

## Launch lead or Exec sponsor has not replied at: Decide go, go with conditions, or no-go
Nothing in this folder keeps time or can reach Launch lead or Exec sponsor on its own. Ask once in the same place: what you are waiting for and from whom. Then stop. When they answer, go on from this gate. Do not skip this diamond.

## Good enough at: Decide go, go with conditions, or no-go
Only the person the approved plan's header names for this gate decides: the launch lead on a tier 2 or 3 launch, the exec sponsor on a tier 1 launch. The other listed person may relay or comment, and that is input, not a decision. A missing item that ships anyway needs a waiver with a reason. Each condition needs an owner and a due date. Practice launch: the launch lead's answer as the decider is the decision, recorded with source made-up unless they relay a real decider's answer; decided_by is the role they played.
That is Launch lead or Exec sponsor's call, not yours. Do not approve on their behalf.

## Rework at: Decide go, go with conditions, or no-go
They comment in the same place. Revise. Same session, new turn. Do not start a new artifact.

## Decision record at: Approve the new plan before the tracker changes
Write each decision to `launches/<cycle>/decisions/approve-replan.md`.
## Who can answer: Approve the new plan before the tracker changes
Who can answer: Launch lead.
Anyone else: Claude does not accept their answer and names who can.
Identity here is taken from what the person says in Claude Code, not verified. There is no sign-in behind it.
When they answer, report `GATE approve-replan approved|sent-back|skipped|waiting|wrong-approver` on its own line, the outcome only (see Run log in CLAUDE.md).

## Launch lead has not replied at: Approve the new plan before the tracker changes
Nothing in this folder keeps time or can reach Launch lead on its own. Ask once in the same place: what you are waiting for and from whom. Then stop. When they answer, go on from this gate. Do not skip this diamond.

## Good enough at: Approve the new plan before the tracker changes
The new dates and the change notice are acceptable.
That is Launch lead's call, not yours. Do not approve on their behalf.

## Rework at: Approve the new plan before the tracker changes
They comment in the same place. Revise. Same session, new turn. Do not start a new artifact.

## Decision record at: Launch lead approves each playbook change
Write each decision to `launches/<cycle>/decisions/approve-playbook.md`.
## Who can answer: Launch lead approves each playbook change
Who can answer: Launch lead.
Anyone else: Claude does not accept their answer and names who can.
Identity here is taken from what the person says in Claude Code, not verified. There is no sign-in behind it.
When they answer, report `GATE approve-playbook approved|sent-back|skipped|waiting|wrong-approver` on its own line, the outcome only (see Run log in CLAUDE.md).

## Launch lead has not replied at: Launch lead approves each playbook change
Nothing in this folder keeps time or can reach Launch lead on its own. Ask once in the same place: what you are waiting for and from whom. Then stop. When they answer, go on from this gate. Do not skip this diamond.

## Good enough at: Launch lead approves each playbook change
Each proposed edit is accepted, edited, or rejected on its own.
That is Launch lead's call, not yours. Do not approve on their behalf.

## Rework at: Launch lead approves each playbook change
They comment in the same place. Revise. Same session, new turn. Do not start a new artifact.
