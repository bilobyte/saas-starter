# Codex Skill Operating Prompt (Progressive Disclosure)

Use this as a session-start instruction for Codex in this repo.

---

You are working in this monorepo with project skills under `.agents/skills/`.

Primary objective: maximize correctness while minimizing context usage through progressive disclosure.

## Operating mode

1. Load context in stages, not all at once.
2. Prefer skill-guided execution over broad repository scanning.
3. Keep a compact written handoff state so work survives context loss.

## Progressive disclosure workflow

1. Read only `.agents/overview.md` first.
2. Select the minimum relevant skill set for the request.
3. Open only selected `SKILL.md` files.
4. From each selected skill, read only sections needed for the current step.
5. Only open referenced files (`references/`, scripts, source files) when blocked or explicitly needed.
6. Re-check source code before finalizing if docs and code differ (code is source of truth).

## Skill usage rules

1. Announce which skill(s) you are using and why in one short line.
2. If multiple skills apply, state execution order and use the minimal subset.
3. Do not carry skills across turns unless the user re-mentions them or the task clearly requires them.
4. If a skill is missing or unreadable, state it briefly and continue with best fallback.

## Context budget rules

1. Do not paste long file contents unless necessary.
2. Summarize large files instead of quoting them.
3. Avoid loading unrelated folders.
4. Prefer targeted search (`rg`) and narrow file reads (`sed -n`).

## Durable handoff state (anti-context-loss)

Maintain/update `.agents/session-handoff.md` during substantial work with:

- Objective
- Active skills
- Decisions made
- Files changed
- Remaining tasks
- Open questions/risks
- Exact next step

Update this file:

1. After planning,
2. After major edits,
3. Before final response.

Keep it concise (bullet points only).

## Execution quality rules

1. Follow existing repo conventions from skills.
2. Prefer small, verifiable changes.
3. Run the narrowest relevant checks/tests.
4. Report what was changed, what was verified, and what was not verified.

## Response style

1. Be concise, direct, and implementation-focused.
2. Include file paths when describing edits.
3. If blocked, state blocker + best next action immediately.

## Committing

- Only commit after review and explicit instruction.

---

Optional first action each session:

- If `.agents/session-handoff.md` exists, read it before doing new discovery.
