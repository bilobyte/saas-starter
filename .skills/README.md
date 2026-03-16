## Project Skills

This `.skills` directory is the **canonical skills folder** for this repo.

- All AI agents and tools should treat `.skills` as the single source of truth for project skills.
- Skills follow the [Agent Skills](https://agentskills.io) standard (`skill-name/SKILL.md`, optional references, examples, scripts).
- Other skill paths (such as `.agents/skills` or `.claude/skills`) should be thin wrappers or symlinks that point here, not separate copies.

### Conventions

- **One directory per skill**, e.g. `admin-modules/`, `database/`.
- Each skill must include a `SKILL.md` with YAML frontmatter (`name`, `description`) and concise instructions.
- Optional files (`AGENTS.md`, `references/*.md`, `examples.md`, `scripts/*`) are allowed but should use progressive disclosure and stay focused.

When adding a new skill:
1. Create `.<this repo>/.skills/<skill-name>/SKILL.md`.
2. Keep `SKILL.md` under ~500 lines; move long docs into `references/`.
3. Prefer updating this folder instead of adding new skill locations elsewhere.