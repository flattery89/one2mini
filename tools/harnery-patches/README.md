# Local harnery engine patches

Unified diffs against the harnery engine this repo pins in `package.json` and
installs to `node_modules/harnery`. `npm install` (run by `bin/setup`) applies
them through the `postinstall` step via `bin/patch-harnery`; `bin/patch-harnery
--check` reports whether every patch is in place. The engine version, and every
local fix to it, are therefore owned by this repo: no machine's global harnery
is involved.

**Upgrading the engine:** change the version in `package.json`, run
`bin/setup`, and read what the patch step reports. When a patch no longer fits,
the script says so: check whether upstream fixed the problem (retire the patch)
or re-cut it against the new code.

## 0001-session-name-gate-narration

**Symptom (Tue Sep 15, 2026, agent-Kestrel, session `1b2a4e1a…`):** after
`set-task` minted a session name, every non-harnery tool call was denied with
"Session name display required" even though the fenced block was visibly in
the chat. The `suggest-name` recovery never recovered; the Stop hook bounced
the same way. Five recovery attempts, then the session was stuck.

**Cause:** Claude Code 2.1.270 (desktop app) sends the model's short pre-tool
reply — the line of text you see just before a tool runs — as a *narration*
block, and persists it to the session transcript as a `thinking` block with the
text stripped out (only the signed envelope remains, whose label reads
`narration`). Harnery's gate verifies the name by reading the transcript for a
`text` block right after the mint. It found a content-less thinking row instead,
treated that as "the agent replied with something else", and denied. Nothing
the agent could type would ever land in the transcript as `text` while it was
about to call a tool, so the loop had no exit. Version 2.1.260 kept the
narration text in the row; 2.1.270 does not.

A second, smaller bug rode along: when the model thinks before showing the
block, Claude Code writes the thinking block and the text block as separate
rows, and the scanner judged the thinking row (no text) as the reply — also
"absent".

**Fix (hooks only; `src/` runs under Bun, `dist/` is the Node fallback):**

- `resolve/transcript.ts` — rows holding only thinking blocks are skipped, so
  the text row behind them is still found. A stripped narration block reads as
  *unavailable* evidence (`reply_text_redacted`), never as absent. The verdict
  follows the reply to the latest mint, so `suggest-name` really does open a
  fresh boundary. Narration that still carries text (2.1.260) is matched like
  text.
- `session-name-presence.ts` + `cli.ts` — the Stop-time check now receives the
  same three-state inspection and omits the observation when it is unavailable,
  so Stop fails open exactly like PreToolUse instead of blocking on evidence
  it cannot read.

Sandbox proof via the real hooks (`HARNERY_COORD_ROOT_OVERRIDE`): mint →
stripped narration → tool is **allowed**; mint → tool with no reply at all is
still **denied**; mint → text block is allowed and stamps the latch.

## 0002-eastern-time-zone

**Symptom (Mon Sep 28, 2026, agent-Bianca):** the status box and journal
timestamps read Central time; Joe is on Eastern and corrected an agent that
reported "6:32 PM" at 7:32 PM.

**Cause:** the engine hardcodes `timeZone: "America/Chicago"` in its time
formatters (journal, context, agents status, eml) with no setting to override.

**Fix:** swap every `America/Chicago` for `America/New_York` in both `src/` and
`dist/`. Retire this patch if upstream adds a configurable time zone.
