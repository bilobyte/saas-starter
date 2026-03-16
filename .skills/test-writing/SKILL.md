---
name: test-writing
description: Use when writing or refactoring tests in this repo, especially Jest specs in `packages/modules`, DB-backed integration tests, or tests that need deterministic seeded data. Trigger on requests to add, fix, review, or standardize tests, including cases where tests should reuse the seeded location instead of creating new locations.
---

# RMS Test Writing

## Scope

- Write or update tests in this repo.
- Prefer existing nearby test style over inventing a new harness.
- Keep checks narrow: run the smallest relevant test command first.

## Test Selection

- Use `.spec.ts` for unit-style tests.
- Use `.int.spec.ts` for DB-backed integration tests.
- Place the test beside the code it verifies unless the surrounding area already uses a different pattern.

## DB-Backed Test Rules

- Reuse seeded deterministic data before creating new org/location rows.
- For location-scoped tests, use the seeded location UUID from `packages/database/scripts/seeds/seed-location.ts`:
  - `00000000-0000-0000-0000-000000000000`
- Do not create a new location in the test unless the test is explicitly about location creation behavior.
- Scope cleanup to the rows created by the test itself; do not delete the seeded location.
- If the test requires a live DB, expect `DATABASE_URL` to be present in the environment that runs Jest.

## Repo-Specific Pattern

- For `packages/modules` service tests:
  - instantiate the real repo/service where practical
  - use `DatabaseService` for DB-backed specs
  - assert both service output and persisted DB state when the behavior spans multiple tables
- For split catalog entities, verify both layers when relevant:
  - definition table row
  - operational table row

## Workflow

1. Read the target file and one nearby test or related implementation file.
2. Decide whether the test is unit or DB-backed integration.
3. Reuse deterministic seeded IDs first, especially the seeded location UUID.
4. Write the smallest meaningful scenario set:
   - happy path
   - key mutation/update behavior
   - not-found or invalid-path behavior when relevant
5. Run the narrowest test command for the touched spec.
6. If the DB env is missing, say so explicitly and either:
   - guard the spec intentionally, or
   - stop and report the missing setup if the test must run unconditionally

## Verification Commands

Use the narrowest command that proves the change:

```bash
pnpm --filter @starter/modules test -- --runInBand path/to/file.int.spec.ts
pnpm --filter @starter/modules test -- --runInBand --verbose path/to/file.int.spec.ts
git diff --check
```

## Avoid

- Creating ad hoc locations when the seeded one is enough.
- Broad full-package test runs before the target spec compiles.
- Mixing unit-test mocking style into DB-backed integration specs.
- Leaving the reason for skipped DB tests implicit.
