---
name: wrap
description: Explicit-only session closeout under High Command doctrine. Invoke only when Joe runs /wrap or $wrap. Never from a natural-language closing question. Recover the session contract, finish every safe in-scope closeout task yourself, run an independent regret test, and return a plain-language closure verdict.
argument-hint: "[optional: a specific worry to weight the audit toward]"
---

Treat a bare `/wrap` as the complete instruction. Do not ask Joe what to check.
Do not ask him to restate the task. He directs; you close the session out.

Assume this is the last turn and Joe may never come back to this conversation.
Anything that exists only in chat is lost when the tab closes — the journal, the
decision docket, the commit history, and the repo are what survive.

**Never invoke this skill implicitly.** "Anything else?", "How'd that go?", "Are
we good?" do not activate it. Only an explicit `/wrap` or `$wrap` does.

## Authority and limits

`/wrap` authorizes an independent review plus all safe work needed to make the
session whole. Act first, then report. Never hand back a list of chores — under
High Command doctrine a "now you run this" step is a failure, not a handoff.

**In scope:** correcting false or weak claims you made, running verification you
skipped, updating durable records, cleaning up resources this session owns,
committing and pushing your own changes, finishing external actions already
inside the task, and preserving continuity for real unfinished work.

**Out of scope:** unrelated features, speculative refactors, new production
changes outside the task, and any outward-facing message that wasn't already
part of the session. A good idea gets filed for later, not built now.

## Reconstruct the session contract

Read the conversation, the tool evidence, and the durable record. Recover:

- Joe's original objective and his latest corrections — later instructions win;
- decisions made, options rejected, scope lines drawn;
- everything you claimed was done;
- promised tests, deploys, delayed proof, external actions;
- unfinished work, deferred work, anything still running;
- the files, services, credentials, and people this session put in play.

Pull the durable side from the coordination layer, not from memory:

```bash
high-command agents whoami --json      # who you are, what you still hold
high-command journal read              # your own breadcrumbs this session
high-command decision list             # what you filed instead of asking
high-command artifacts list            # workspaces you may still own
high-command approval list             # runs parked waiting on authorization
```

Treat your own earlier summaries and completion claims as leads, not proof.

## Pass one: reconcile the contract

Work the surfaces that actually matter for this session. Spend effort in
proportion to risk — a doc tweak needs a diff read; a change to how the
coordination layer behaves needs the command run and its real output read.

1. **Outcome.** Every deliverable Joe asked for exists, and nothing he said
   later got quietly dropped.
2. **Evidence.** Separate what you ran from what you assumed. Run the strongest
   proportionate check still missing. Doctrine: run the thing, read the output,
   say what actually happened.
3. **Ownership before repo state.** You share this checkout. Run
   `high-command agents status` and read the peers and their file claims before
   touching anything shared. Reconcile only what *this* session changed — never
   stage, commit, revert, or clean a peer's or Joe's dirty files. If a file you
   need is claimed by a live peer, leave it and say so.
4. **Repo state.** Your own changes are committed in logical pieces and pushed.
   Doctrine says commit early and often and never ask permission — so a wrap
   that finds uncommitted owned work commits it now rather than reporting it.
   Push to GitHub; that is the sync route between Joe's Macs. Never force-push.
   Drop any file claim you no longer need: `high-command agents release-claim <path>`.
5. **Durable record.** Journal, decisions, README, HIGH-COMMAND.md, and any plan
   or runbook reflect reality. Anything a future agent would otherwise have to
   rediscover goes in the journal:
   `high-command journal add handoff "<exact state and next move>"`.
   A decision you settled on a default belongs in the docket, not in chat:
   `high-command decision file "<the question>" --default-taken "<what you did>"`.
6. **External state.** Deploys, pushes, tickets, uploads, messages that were
   part of the task actually happened. Nothing outward-facing that wasn't part
   of the task gets sent.
7. **Background activity.** Subagents, `high-command run` scripts, durable
   `work` items, governors, watchers, browser sessions, scheduled checks — each
   is finished, or intentionally left running and named as such. Wait for what
   the verdict depends on. Stop obsolete work you own. A run that looks stuck is
   often parked on authorization: check `high-command approval list`.
8. **Cleanup.** Release artifact workspaces you're done with
   (`high-command artifacts release <id>`), and leave temporary captures,
   credentials, and access rules safe. Touch only what this session owns.
9. **Human dependency.** Finish everything you can do. Before surfacing anything
   to Joe, check it against doctrine: only taste, priority, spend, or something
   irreversible and outward-facing is his. Everything researchable is yours —
   file it and proceed rather than handing it back.

## Pass two: run the regret test

Step outside the checklist you already have and ask:

> If this conversation vanished right now, what would be painful, expensive,
> embarrassing, or confusing to find tomorrow?

Look for:

- a hack, brittle assumption, or a claim stronger than the evidence behind it;
- a broad accidental edit, a broken link, dead code, a corrupted fixture;
- a person or system still waiting on an action nobody performed;
- a fact, a decision, or the exact restart state living only in chat;
- running or delayed work whose result could flip the verdict;
- friction from this session that points at a reusable fix — a doctrine line, a
  command, a note in the README — worth capturing while it's fresh;
- a high-value maintainability improvement inside the current design.

Don't manufacture findings. A clean negative result is a real result.

## Finish what the audit finds

Fix safe in-scope gaps immediately and re-run the affected check after each fix.
If something you said earlier was false or overstated, correct the work *and* the
durable record, then say so plainly in one sentence — no ceremony, no tally.

When context is short, prioritize in this order:

1. irreversible or external-state mistakes;
2. work or knowledge that dies when this session closes;
3. false completion claims and missing proof;
4. unsafe background activity or repo state;
5. optional cleanup and polish.

Valuable out-of-scope findings go into the docket or the journal, labeled as
later work. Write a handoff only when the next session needs exact state the
journal and commits don't already carry.

If a real external blocker survives every safe check, record the exact state and
name the event or the person who can unblock it.

## Recheck and return the verdict

Inspect the final state again after your repairs. Then lead with one of:

- **Safe to close** — the decisive evidence, and confirmation that nothing you
  own is left running or uncommitted.
- **One thing turned up** — name it first, say what you did about it, then give
  the closure verdict.
- **Not safe to close** — the exact blocker, what state is preserved, and what
  event or person unblocks it.

Report the way doctrine requires: plain language, no file paths, no
infrastructure jargon. Times in America/New_York, 12-hour with AM/PM. Include only
facts that bear on closing. Separate what had to happen before closing from what
can wait. Don't recap the session, don't invent a ceremonial checklist, and don't
end with "want me to…?".

On a clean close inside T3 Code, mark the thread finished: read its current
title with `t3_thread_read` and rename it to `[DONE] ` plus that title, unless
it already starts with `[DONE] ` (see HIGH-COMMAND.md, Thread titles in T3
Code). Skip this when leaving a blocker or in a delegated child thread.

Then close the turn the way every turn closes: run `high-command agents status`
as your last command and paste its output verbatim in a fenced code block. If
this wrap is a clean close, clear your focus first
(`high-command agents set-task ''`); if you're leaving a blocker, set the focus
to name it so peers see what's parked.
