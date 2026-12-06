# Changelog

Each release has a zip, checksums and a build-provenance attestation on its GitHub release page. SECURITY.md says how to check them.

## v0.2.1

- **Shorter skill names:** each skill's folder is now named for what it does, such as `record-week` or `draft-followups`, instead of a long name cut off mid-word. You can ask for a step by that name, as in `/score-week`. Nothing else about the skills changed.
- **Tidier files:** `BUILD.json` now holds only the version, and comments left by the tool that generates the agent are gone.
- **Upgrading from v0.2.0:** unzip v0.2.1 into a new folder and copy your files across as in the v0.1.0 steps below (`setup/launches.json` too, if you have it). Don't unzip it over your old folder, or the old skill folders will stay alongside the new ones.
- **Still true:** it drafts; you send. It's free under the MIT license; you need Claude Code on a paid Claude plan, and Node.js.

## v0.2.0

- **No made-up defaults:** if there is no playbook, or it has no tasks, a task with no lead time, or no gates, the agent says what is missing and stops. It does the same when a gate packet is due and the playbook doesn't say what must be true to pass that gate. It no longer drafts defaults for you to adjust: the launch lead adds the missing part to the playbook. A tier with no tasks of its own still borrows the nearest tier's, each marked so you can correct it.
- **Gate decisions are unchanged:** a live launch's go, go with conditions, or no-go is still a Launch history entry, added through the same checked write as the tracker change. A made-up decision is still refused. A practice launch's decision still goes to Practice history.
- **A new safety check:** the hook `.claude/hooks/guard-handoff.mjs` keeps the agent from editing `setup/readiness.json` and `setup/state.json` itself. SECURITY.md lists it with the others.
- **Setup answers have a new file:** they are kept in `setup/launches.json` instead of `setup/state.json`. A folder upgraded from v0.1.0 has its answers carried over automatically (see below).
- **The calculator:** the skills call `scripts/calc.mjs`. `scripts/launch-calc.mjs` still ships.
- **Still true:** it drafts; you send. It's free under the MIT license; you need Claude Code on a paid Claude plan, and Node.js. Your launch files stay in this folder unless you choose Google Sheets or Drive. What you type, and what the agent reads, goes to Anthropic to run the model, as in any Claude session.

### Upgrading from v0.1.0

1. Unzip v0.2.0 into a new folder. Don't unzip it over your v0.1.0 folder.
2. Copy these from your v0.1.0 folder into the new one, wherever you have them:
   - `launches/`, `practice/`, `history/` and `runs/txn/`
   - `setup/state.json`, `setup/policy.json` and `setup/.env`
   - `tracker/launch-tracker.csv`, `playbook/playbook.md`, `launch-folder/` and `connections.json`

   Copy just those files from `setup/`, not the whole folder: the new `setup/readiness.json` must stay.
3. Open the new folder in Claude Code. When the session starts, your setup answers are copied from `setup/state.json` into `setup/launches.json`, and the agent tells you in one line. It doesn't ask again for anything you already answered. Your `setup/state.json` isn't changed, and an existing `setup/launches.json` is never overwritten.

## v0.1.0

The first public release.

- **What it does:** turns a launch playbook into a plan with owners and dates, scores every task red, amber or green each week, drafts the nudges and the weekly report, prepares gate packets, re-plans when a date moves, and runs a retro that proposes playbook edits. It drafts; you send.
- **Practice launches:** you play out made-up weeks in a separate tracker and history. Nothing a practice run writes touches a live launch.
- **Live launches:** the tracker changes only through a staged, checked write that is read back. Made-up answers are refused.
- **Storage:** the tracker, the playbook and the launch folder are files in this folder by default. Google Sheets and Google Drive are optional, through Claude's connectors.
- **Tests:** the tests in `tests/` run on every change, with no network and nothing to install.
