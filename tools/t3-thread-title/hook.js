#!/usr/bin/env node
"use strict";
/**
 * Makes an agent running inside T3 Code rename its own thread to its session
 * name, so Joe can see at a glance who is working on what.
 *
 * Claude Code runs this as a hook:  node hook.js <event>
 *
 *   session-start  Save T3CODE_THREAD_ID, since later hooks may not see it.
 *   post-tool-use  When `set-task` hands out the session name, the title is
 *                  owed: tell the agent the exact rename. When the rename
 *                  succeeds with that exact title, the debt is paid.
 *   post-tool-use-failure
 *                  The rename call failed: stop blocking and have the agent
 *                  print the title in a code block instead.
 *   pre-tool-use   While the title is owed, refuse every tool except loading
 *                  the rename tool and the rename itself.
 *
 * Outside T3 Code, and in delegated child threads (T3 titles those itself),
 * this does nothing. It only ever enforces the start-of-session rename; the
 * "[DONE] " rename at the end is an instruction in HIGH-COMMAND.md.
 *
 *   node hook.js install <settings.json>
 *
 * adds these hooks to a Claude Code settings file, idempotently. bin/setup runs
 * it after `high-command init`, which keeps hook entries it didn't write.
 */

const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const RENAME_TOOL = "mcp__t3-code__t3_thread_update";
const DELEGATED_PREFIX = "thread:delegated-task:";
// After this many refused tool calls the block lifts, so a broken T3 tool can
// never wedge a session. The agent falls back to printing the title.
const MAX_REFUSALS = 4;

const STATE_DIR = path.join(os.tmpdir(), "high-command-t3-title");

const EVENTS = {
  SessionStart: "session-start",
  PreToolUse: "pre-tool-use",
  PostToolUse: "post-tool-use",
  PostToolUseFailure: "post-tool-use-failure",
};

function statePath(sessionId) {
  return path.join(STATE_DIR, `${String(sessionId).replace(/[^A-Za-z0-9_-]/g, "_")}.json`);
}

function loadState(sessionId) {
  try {
    return JSON.parse(fs.readFileSync(statePath(sessionId), "utf8"));
  } catch {
    return {};
  }
}

function saveState(sessionId, state) {
  fs.mkdirSync(STATE_DIR, { recursive: true });
  fs.writeFileSync(statePath(sessionId), JSON.stringify(state));
}

function emit(event, fields) {
  process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: event, ...fields } }));
}

function renameInstruction(title) {
  return [
    "T3 Code thread title owed. Rename this thread now, before any other tool call:",
    `call ${RENAME_TOOL} with action "rename" and title exactly "${title}". Do not pass threadId.`,
    `If the tool is deferred, load it first with ToolSearch query "select:${RENAME_TOOL}".`,
    "Never use action \"regenerate_title\".",
  ].join(" ");
}

function fallbackInstruction(title) {
  return `The T3 Code thread rename did not go through. Print the title by itself in a fenced code block so it can be copied:\n\n\`\`\`\n${title}\n\`\`\``;
}

/** Pull the session name out of a `set-task` result, if this is one. */
function suggestedName(toolResponse) {
  const text = typeof toolResponse === "string"
    ? toolResponse
    : [toolResponse?.stdout, JSON.stringify(toolResponse ?? "")].filter(Boolean).join("\n");
  if (!/"first_of_session"\s*:\s*true/.test(text)) return null;
  const m = text.match(/"suggested_session_name"\s*:\s*"((?:[^"\\]|\\.)*)"/);
  if (!m) return null;
  try {
    return JSON.parse(`"${m[1]}"`);
  } catch {
    return null;
  }
}

function handle(event, input) {
  const sessionId = input.session_id;
  if (!sessionId) return;
  const state = loadState(sessionId);

  if (event === "session-start") {
    const threadId = process.env.T3CODE_THREAD_ID || state.threadId;
    if (!threadId) return;
    saveState(sessionId, { ...state, threadId });
    return;
  }

  const threadId = state.threadId || process.env.T3CODE_THREAD_ID;
  if (!threadId || threadId.startsWith(DELEGATED_PREFIX)) return;

  if (event === "pre-tool-use") {
    if (!state.owed) return;
    const tool = input.tool_name;
    if (tool === "ToolSearch" || tool === RENAME_TOOL) return;
    const refusals = (state.refusals || 0) + 1;
    if (refusals >= MAX_REFUSALS) {
      saveState(sessionId, { ...state, owed: null, refusals, gaveUp: true });
      emit("PreToolUse", { additionalContext: fallbackInstruction(state.owed) });
      return;
    }
    saveState(sessionId, { ...state, refusals });
    emit("PreToolUse", {
      permissionDecision: "deny",
      permissionDecisionReason: renameInstruction(state.owed),
    });
    return;
  }

  if (event === "post-tool-use") {
    if (input.tool_name === RENAME_TOOL) {
      if (!state.owed) return;
      const args = input.tool_input || {};
      const response = JSON.stringify(input.tool_response ?? "");
      const forThisThread = !args.threadId || args.threadId === threadId;
      const renamed = args.action === "rename" && args.title === state.owed
        && /"action"\s*:\s*"rename"/.test(response.replace(/\\"/g, '"'));
      if (forThisThread && renamed) {
        saveState(sessionId, { ...state, owed: null, titled: state.owed });
        return;
      }
      emit("PostToolUse", {
        additionalContext: `That did not rename this thread to the exact title. ${renameInstruction(state.owed)}`,
      });
      return;
    }
    // One start-of-session title per session, never a second one mid-session.
    if (state.titled || state.owed || state.gaveUp) return;
    const title = suggestedName(input.tool_response);
    if (!title) return;
    saveState(sessionId, { ...state, owed: title, refusals: 0 });
    emit("PostToolUse", { additionalContext: renameInstruction(title) });
    return;
  }

  if (event === "post-tool-use-failure") {
    if (input.tool_name !== RENAME_TOOL || !state.owed) return;
    saveState(sessionId, { ...state, owed: null, gaveUp: true });
    emit("PostToolUseFailure", { additionalContext: fallbackInstruction(state.owed) });
  }
}

function install(settingsFile) {
  const settings = fs.existsSync(settingsFile) ? JSON.parse(fs.readFileSync(settingsFile, "utf8")) : {};
  settings.hooks = settings.hooks || {};
  let added = 0;
  for (const [key, sub] of Object.entries(EVENTS)) {
    const command = `node "\${CLAUDE_PROJECT_DIR:-.}"/tools/t3-thread-title/hook.js ${sub}`;
    const groups = settings.hooks[key] || [];
    const present = groups.some((g) => (g.hooks || []).some((h) => h.command === command));
    if (present) continue;
    groups.push({ hooks: [{ type: "command", command }] });
    settings.hooks[key] = groups;
    added++;
  }
  fs.writeFileSync(settingsFile, `${JSON.stringify(settings, null, 2)}\n`);
  console.log(added ? `added ${added} T3 thread-title hooks` : "T3 thread-title hooks already present");
}

const [event, arg] = process.argv.slice(2);
if (event === "install") {
  install(arg);
} else {
  let raw = "";
  process.stdin.on("data", (chunk) => (raw += chunk));
  process.stdin.on("end", () => {
    try {
      handle(event, JSON.parse(raw || "{}"));
    } catch {
      // A broken title hook must never break the session.
    }
  });
}
