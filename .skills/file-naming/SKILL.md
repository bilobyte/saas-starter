---
name: file-naming
description: Use when creating or renaming files and folders to keep naming, suffixes, and legacy exceptions consistent across apps and packages.
---

# Repo File Naming

## Default rule

- Use `kebab-case` for new files and folders.
- Keep names descriptive and role-based (for example `products.controller.ts`, `location-context.tsx`).

## Common suffix patterns

- NestJS/API files:
  - `.controller.ts`, `.service.ts`, `.module.ts`, `.guard.ts`, `.decorator.ts`, `.repo.ts`, `.types.ts`, `.filter.ts`.
- Frontend module files:
  - `queries.ts`, `mutations.ts`, `keys.ts`, `constants.ts`, `utils.ts`, `types.ts`, `index.ts`.
- React context/provider files:
  - `*-context.tsx`, `*-provider.tsx`.
- Tests:
  - `.spec.ts` for unit tests.
  - `.int.spec.ts` for integration-style repository tests.

## Casing for fields and type shapes

- API/DTO/DB keys should stay `snake_case` to match existing contracts and schema columns.
- Type names and interface names stay `PascalCase`.

## Existing exceptions (do not copy for new files)

- Legacy PascalCase content exists under `apps/dashboard/src/modules/catalog/components_deprecated/`.
- Current non-kebab filenames outside deprecated folders are:
  - `apps/dashboard/src/app/(auth)/login/_components/LoginForm.tsx`
  - `apps/dashboard/src/app/(auth)/login/_components/SetupForm.tsx`
  - `apps/dashboard/src/components/providers/ReactQueryProvider.tsx`
  - `apps/dashboard/src/modules/location/components/CreateLocationForm.tsx`

## Verification command

Use this to spot newly introduced uppercase filenames:

```bash
find apps packages -path '*/src/*' -type f \( -name '*.ts' -o -name '*.tsx' -o -name '*.js' \) \
  | rg -v 'components_deprecated|dist|\.next|node_modules' \
  | rg '[A-Z]'
```
