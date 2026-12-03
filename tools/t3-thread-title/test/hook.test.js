"use strict";
const { test } = require("node:test");
const assert = require("node:assert");
const { spawnSync } = require("node:child_process");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const HOOK = path.join(__dirname, "..", "hook.js");
const TITLE = "Agent Test - Some topic";
const SET_TASK = { stdout: JSON.stringify({ first_of_session: true, suggested_session_name: TITLE }) };
const RENAME_OK = [{ type: "text", text: JSON.stringify({ action: "rename", title: TITLE }) }];

function harness(threadId = "thread-abc") {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "t3title-"));
  const session_id = `s-${Math.random().toString(36).slice(2)}`;
  return (event, input = {}) => {
    const env = { ...process.env, TMPDIR: tmp, T3CODE_THREAD_ID: event === "session-start" ? threadId : "" };
    const r = spawnSync("node", [HOOK, event], { input: JSON.stringify({ session_id, ...input }), env, encoding: "utf8" });
    return r.stdout ? JSON.parse(r.stdout).hookSpecificOutput : null;
  };
}

test("blocks other tools until the exact rename succeeds", () => {
  const run = harness();
  run("session-start");
  assert.equal(run("pre-tool-use", { tool_name: "Bash" }), null);
  assert.match(run("post-tool-use", { tool_name: "Bash", tool_response: SET_TASK }).additionalContext, /Agent Test - Some topic/);
  assert.equal(run("pre-tool-use", { tool_name: "Bash" }).permissionDecision, "deny");
  assert.equal(run("pre-tool-use", { tool_name: "ToolSearch" }), null);
  assert.equal(run("pre-tool-use", { tool_name: "mcp__t3-code__t3_thread_update" }), null);
  // Wrong title does not count.
  const wrong = run("post-tool-use", { tool_name: "mcp__t3-code__t3_thread_update", tool_input: { action: "rename", title: "Agent Test" }, tool_response: RENAME_OK });
  assert.match(wrong.additionalContext, /did not rename/);
  assert.equal(run("pre-tool-use", { tool_name: "Bash" }).permissionDecision, "deny");
  // Another thread's id does not count.
  run("post-tool-use", { tool_name: "mcp__t3-code__t3_thread_update", tool_input: { action: "rename", title: TITLE, threadId: "other" }, tool_response: RENAME_OK });
  assert.equal(run("pre-tool-use", { tool_name: "Read" }).permissionDecision, "deny");
  // Exact rename lifts the block.
  assert.equal(run("post-tool-use", { tool_name: "mcp__t3-code__t3_thread_update", tool_input: { action: "rename", title: TITLE }, tool_response: RENAME_OK }), null);
  assert.equal(run("pre-tool-use", { tool_name: "Bash" }), null);
  // A later set-task never asks for a second rename.
  assert.equal(run("post-tool-use", { tool_name: "Bash", tool_response: SET_TASK }), null);
});

test("a failed rename lifts the block and asks for the code block", () => {
  const run = harness();
  run("session-start");
  run("post-tool-use", { tool_name: "Bash", tool_response: SET_TASK });
  const out = run("post-tool-use-failure", { tool_name: "mcp__t3-code__t3_thread_update" });
  assert.match(out.additionalContext, /```\nAgent Test - Some topic\n```/);
  assert.equal(run("pre-tool-use", { tool_name: "Bash" }), null);
});

test("gives up after repeated refusals so a session can never wedge", () => {
  const run = harness();
  run("session-start");
  run("post-tool-use", { tool_name: "Bash", tool_response: SET_TASK });
  for (let i = 0; i < 3; i++) assert.equal(run("pre-tool-use", { tool_name: "Bash" }).permissionDecision, "deny");
  const last = run("pre-tool-use", { tool_name: "Bash" });
  assert.equal(last.permissionDecision, undefined);
  assert.match(last.additionalContext, /fenced code block/);
  assert.equal(run("pre-tool-use", { tool_name: "Bash" }), null);
});

test("does nothing outside T3 Code or in a delegated child thread", () => {
  for (const id of ["", "thread:delegated-task:xyz"]) {
    const run = harness(id);
    run("session-start");
    assert.equal(run("post-tool-use", { tool_name: "Bash", tool_response: SET_TASK }), null);
    assert.equal(run("pre-tool-use", { tool_name: "Bash" }), null);
  }
});

test("install is idempotent and keeps existing hooks", () => {
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "t3title-")), "settings.json");
  fs.writeFileSync(file, JSON.stringify({ hooks: { PreToolUse: [{ hooks: [{ type: "command", command: "other" }] }] } }));
  spawnSync("node", [HOOK, "install", file]);
  spawnSync("node", [HOOK, "install", file]);
  const hooks = JSON.parse(fs.readFileSync(file, "utf8")).hooks;
  assert.equal(hooks.PreToolUse.length, 2);
  assert.equal(hooks.PreToolUse[0].hooks[0].command, "other");
  for (const key of ["SessionStart", "PostToolUse", "PostToolUseFailure"]) assert.equal(hooks[key].length, 1);
});
