---
name: all-models
description: Run one task on every Claude model at once (Fable, Opus, Sonnet and Haiku), one subagent per model working in parallel, then compare and combine what they return. Use when the user says "all models", "every model", "ask all the models", "second opinion from each model", "model team" or "/all-models". Not for the #harness flow, whose agents already pick their own models.
---

# All models

One subagent per Claude model, launched together so they run at the same time:

| Agent | Model | Good at |
|---|---|---|
| `fable-agent` | Fable | the hardest, longest-running work: root causes, outages, architecture |
| `opus-agent` | Opus | complex reasoning: planning, reviews, tricky bugs |
| `sonnet-agent` | Sonnet | everyday coding: building and editing |
| `haiku-agent` | Haiku | simple tasks, fast and cheap: lookups, searches, quick checks |

The job column follows Claude Code's model guide (code.claude.com/docs/en/model-config).

Only the main thread can launch them: a subagent cannot start other subagents.

## Pick a mode

- **Compare** (the default): every model gets the same task. Use it for a question,
  a decision, a review or a design choice where a second (third, fourth) opinion helps.
- **Team**: one job split by strength. Haiku gathers the facts (files, numbers, what
  exists), Sonnet builds, Opus plans and reviews, Fable takes the hardest part (a
  root cause, an architecture decision). Use it for a bigger job with separable parts.

Four agents cost about four times one. Fable and Opus cost the most, Haiku the least.
For a large job, say what you are about to fan out before you do it.

## Compare

1. Write ONE self-contained prompt. Subagents do not see this conversation, so
   include the goal, the files or links to read, the constraints, and what to return.
   Ask for the answer in this shape: **Answer**, **Evidence** (file:line or source),
   **Confidence** (high / medium / low, and why).
2. Launch all four in a single message (four Agent calls with `subagent_type`
   `fable-agent`, `opus-agent`, `sonnet-agent` and `haiku-agent`). Calls in one
   message run at the same time; separate messages would run one after another.
3. Read-only by default. If the task needs file edits, give each agent
   `isolation: "worktree"` so their changes cannot collide, and compare the diffs.
4. When all four are back, report:
   - each model's answer in a line or two;
   - where they agree;
   - where they differ, and which one is right. Check the disputed point yourself
     (read the code, run the test, open the doc) before naming a winner: agreement
     is a signal, not proof, and a confident wrong answer reads like a right one;
   - the combined answer you recommend.

## Team

1. Haiku first (or in parallel with the others when the parts are independent):
   collect the facts the rest need.
2. Opus plans and reviews what was built; Sonnet builds; Fable takes the part that
   is genuinely hard, and only that, since it costs the most.
3. Pass each agent what it needs from the earlier ones in its prompt, then combine
   the results yourself and check them before reporting.

## Without the agent files

The same fan-out works with any agent type by passing the Agent tool's `model`
parameter (`fable`, `opus`, `sonnet` or `haiku`), for example four
`general-purpose` calls in one message, one per model.
