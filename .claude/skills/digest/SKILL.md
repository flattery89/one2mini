---
name: digest
description: "Roll up everything Joe's agents did and everything waiting on him into one plain-language brief. Use when Joe asks 'what happened today', 'what's waiting on me', 'catch me up', or invokes /digest. Reads journals, decisions, approvals, work, goals, and live agent state; writes nothing."
---

Produce a short plain-language brief for Joe. He is not an engineer: no file
paths, no ids, no jargon. Every section is optional — include it only when it
has something to say. Lead with whatever needs Joe's attention; end with what
was accomplished.

## Gather (read-only)

Run these and read the output. Lead each with an `# intent:` comment.

```bash
high-command agents list                 # who is live right now, their task + lifecycle state
high-command agents health --since 24h   # stale sessions, anomalies, guard activity
high-command approval list               # team runs parked waiting for a human yes/no
high-command decision list --open        # decisions filed and not yet resolved
high-command work list                   # durable objectives and their derived state
high-command governor list               # governed teams and their next action
high-command journal read                # your own thread
```

For each live or recently ended peer named by `agents list`, also read their
journal: `high-command journal read --name <peer>`. Recently archived journals
are listed by the session-start banner; read the ones from the last day with
`high-command journal read --archive <file>`.

## Write the brief

Order matters — Joe reads top-down and may stop:

1. **Waiting on you.** Parked approvals and any open decision marked as a
   genuinely human call (taste, priority, spend, irreversible-and-outward).
   One line each: what it is, what happens on yes, what happens on no.
   If nothing is waiting, say so in one sentence — it's the headline he wants.
2. **Done since yesterday.** From journals' `done` entries and lifecycle
   `done` transitions. Plain outcomes ("the wrap skill now handles X"), not
   activity ("edited SKILL.md").
3. **Still in motion.** Live agents and running work/goals, one line each:
   who, what, and whether they're progressing or look stalled. Flag any agent
   whose session shows stale or whose task hasn't moved in hours — name it as
   "may be stuck" so Joe can decide to nudge or let it be.
4. **Decided without you.** Decisions filed and self-resolved since the last
   digest, so the docket stays legible. One line each with the chosen default.
5. **Housekeeping.** Only genuine problems: guard blocks, sessions needing
   recovery, backups failing. Skip the section when all is quiet.

Time in America/New_York, 12-hour with AM/PM. Keep the whole brief under a
screen. Do not fabricate a quiet day: if a source errored, say that source
couldn't be read rather than implying nothing happened.
