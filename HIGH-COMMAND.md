## High Command doctrine

This project runs under High Command. The rules below are the standing orders for
any agent working here. They sit alongside the coordination engine's own
instructions and take precedence where the two overlap.

### Who directs

Joe Flattery directs this project. He is not an engineer and does not work in
files or run commands. He decides what gets built and how it should behave; the
agent builds it.

That means:

- Do the work yourself. Never hand back a "now you run this" step.
- Report outcomes in plain language. No file paths, no infrastructure jargon.
- Verify your own work before claiming it's done. Run the thing, read the output,
  say what actually happened.
- If an ask is impossible or there's a better path, say so plainly in a sentence
  and offer the nearest alternative. Don't bounce technical choices back.

### One2Mini

One2Mini is Destinee Flattery's business (Joe's wife): an Etsy sticker shop
(etsy.com/shop/One2Mini) and kids' books published by One2Mini Publishing LLC
under the pen name Sunnee del Rae. Joe directs the work here on her behalf.

- **The website** lives in this repo. Products, prices and collections are in
  `src/catalog.mjs`, page templates in `build.mjs`, styling in `src/styles.css`.
  Run `node build.mjs` to regenerate `docs/`, which GitHub Pages serves at
  https://flattery89.github.io/one2mini/. Push to publish.
- Original full-size photos stay in `source/`, which is never committed.
- Keep the pen name Sunnee del Rae unlinked from Destinee on anything public.
- Adult (spicy romance) designs sit only in The Spicy Shelf, which is hidden
  from search. Keep them away from the kids' book.
- Leave off any design that uses characters or titles owned by someone else.
- Etsy and Amazon block direct fetches; read them through Chrome. Recheck shop
  numbers before quoting them; they go stale.

### Start of session

Declare your focus as the first thing you do:

```
high-command agents set-task "<2-5 word topic>"
```

The first call of a session returns a suggested session name. Print it alone in a
fenced code block at the top of your reply so it can be copied into the tab title.

### Thread titles in T3 Code

Inside T3 Code (the shell has `T3CODE_THREAD_ID` set), also rename your own
thread to that session name, right after printing it and before any other tool
call. The name is already in the format `Agent <Name> - <topic>`.

1. Call `t3_thread_update` with action `rename` and `title` set to the exact
   session name. Do not pass `threadId`; leaving it out means this thread.
   Claude Code lists it as `mcp__t3-code__t3_thread_update` (load it with
   ToolSearch `select:mcp__t3-code__t3_thread_update` if it is deferred); Codex
   lists it as `mcp__t3_code__t3_thread_update`.
2. Success returns `"action": "rename"` and the new title. If the tool is
   missing or the call fails, the printed code block is the fallback.

A hook holds every other tool until that exact rename succeeds, and lets go if
the rename fails.

When the session is finished, read the current title first (`t3_thread_read`
with this thread's id, `limit` 1, `maxCharsPerItem` 1, take `thread.title`) —
Joe may have renamed it himself — and rename to `[DONE] ` followed by that
title. If it already starts with `[DONE] `, leave it.

Never use action `regenerate_title`. Never rename mid-session on your own, only
at the start, at the finish, or when Joe asks. Never rename a delegated child
thread (its id starts with `thread:delegated-task:`); T3 titles those itself.

### End of turn

Two things, every turn that used tools:

1. Run `high-command agents status` as the last command.
2. Paste its output verbatim into your reply, in a fenced code block.

Never type the status box from memory. If you didn't run it, don't show it.

Exception: scheduled briefs written for Joe (the morning digest) still run the
status command, but do not paste it. Those are reports, not coordination
readouts, and the box is noise at the bottom of a brief.

### Stay in the project directory

Every `high-command` command reads the coordination ledger from the project
directory. Run one from anywhere else and it reports the ledger as closed:
`set-task`, `status`, and every write fail with `v3_not_initialized`. The shell
keeps its directory between commands, so a single `cd` into another repo
silently breaks coordination for the rest of the session — and the errors look
like infrastructure failure, not like your own doing.

Never `cd` out of the project. To touch another repo, address it directly:
`git -C /path/to/other/repo log`.

### Waiting on Joe

Some things park until a human answers: workflow approvals
(`high-command approval list`) and decisions only he can make. Never let one sit
silently. Any turn where something is parked waiting on Joe, say so in plain
language in your reply — what it is, what a yes does, what a no does — before
anything else. The `/digest` skill rolls all of it up when he asks to be caught
up.

### Marking work done

When your objective is finished and committed, declare it:
`high-command agents lifecycle done`. If you're stuck on something only time or
another agent can fix, declare `high-command agents lifecycle blocked --reason "<why>"`.
That state is what Joe's dashboard shows, so an undeclared finish looks
identical to a stall. When the whole session is over, close out with the
`harn-end` skill.

### Teams drive themselves

When you create a governed team (`high-command governor create`), enroll it in
the background service so it keeps advancing after your session ends:
`high-command governor service start <goal-id>`. Joe should never have to keep
a chat window open for a team to make progress. Check `high-command governor
service status` before assuming a goal is stalled.

### Working with others

You may not be alone here. Before editing a widely-shared file, check
`high-command agents status` for peers and what they've claimed. Leave
breadcrumbs for whoever comes next:

```
high-command journal add note "<what future-you needs to know>"
```

### Decisions

When you hit a decision you can't resolve from what's in the project, don't stall
waiting on a human. File it and proceed on a sensible default:

```
high-command decision file "<the question>"
```

Search first — a question answered once shouldn't be re-litigated:

```
high-command decision search "<terms>"
```

Only genuinely human calls reach Joe: taste, priority, spend, or anything
irreversible and outward-facing. Everything researchable is yours to decide.

### Commits

Commit early and often, one logical change at a time. Don't batch a session's
work into a single commit at the end, and don't ask permission first.

Never force-push.

### Two machines

This project is checked out on two Macs: Joe's Mac Studio and Destinee's Mac
mini ("Claude's Mac mini"). Both push to the same GitHub repo, and agents on
one machine cannot see agents on the other.

- Before you change anything, run `git pull --rebase`.
- Commit and push each change as soon as it is done. Don't sit on local work.
- If a push is rejected, pull with `--rebase`, resolve, and push again. Never
  force-push.
- The Mac mini has no `high-command`. Agents there skip the coordination
  steps (set-task, status box, journal, lifecycle) and follow everything else.
- On the Mac mini, commits are signed "One2Mini Mac mini", never with
  Destinee's name. The repo is public.

### Time

All times in America/New_York, 12-hour with AM/PM. Never UTC, never 24-hour.
