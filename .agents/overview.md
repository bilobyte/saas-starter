# Guidelines

## Skills (AI Guidelines)

Project conventions are split into focused skills in `.agents/skills/`:

| Skill | Purpose |
|-------|---------|
| [architecture](skills/architecture/SKILL.md) | Monorepo layers, boundaries, and cross-package feature flow |
| [file-naming](skills/file-naming/SKILL.md) | File/folder naming rules, suffix patterns, and legacy exceptions |
| [types-package](skills/types-package/SKILL.md) | DTO + HTTP contract conventions in `@starter/types` |
| [admin-modules](skills/admin-modules/SKILL.md) | Feature module conventions for `apps/dashboard/src/modules` |
| [mobile-modules](skills/mobile-modules/SKILL.md) | Feature module conventions for `apps/mobile/src/modules` |
| [api-backend](skills/api-backend/SKILL.md) | NestJS channel/controller/guard conventions in `apps/api` |
| [modules-package](skills/modules-package/SKILL.md) | Reusable domain service/repository patterns in `@starter/modules` |
| [database](skills/database/SKILL.md) | Drizzle schema, migration, SQL policy/function workflows |
| [admin-ui](skills/admin-ui/SKILL.md) | Admin UI workflow router; load targeted references like drawers |

## Canonical Source Paths

- Workspace orchestration:
  - `package.json`
  - `turbo.json`
  - `pnpm-workspace.yaml`
- Apps:
  - `apps/dashboard`
  - `apps/api`
  - `apps/mobile`
- Shared packages:
  - `packages/types`
  - `packages/modules`
  - `packages/database`
  - `packages/workflow`
  - `packages/utils`
  - `packages/ui`

## Fast Checks

```bash
pnpm typecheck
pnpm build
```
