---
name: test-writing
description: Use when writing or refactoring tests in this repo, especially Jest specs in `packages/modules`, DB-backed integration tests, or tests that rely on deterministic seeded data.
---

# Repo Test Writing

## Scope

- Write or update tests in this repo.
- Prefer existing nearby test style over inventing a new harness.
- Keep checks narrow: run the smallest relevant test command first.

## Test Selection

- Use `.spec.ts` for unit-style tests.
- Use `.int.spec.ts` for DB-backed integration tests.
- Place the test beside the code it verifies unless the surrounding area already uses a different pattern.

## DB-Backed Test Rules

- Reuse deterministic seeded data before creating new rows where practical.
- The current starter seed path is admin/user-profile oriented, not organization/location oriented.
- Scope cleanup to the rows created by the test itself; do not wipe shared seeded data.
- If the test requires a live DB, expect `DATABASE_URL` to be present in the environment that runs Jest.

## Repo-Specific Pattern

- For `packages/modules` service tests:
  - instantiate the real repo/service where practical
  - use `DatabaseService` for DB-backed specs
  - assert both service output and persisted DB state when the behavior spans multiple tables

## Workflow

1. Read the target file and one nearby test or related implementation file.
2. Decide whether the test is unit or DB-backed integration.
3. Reuse deterministic seeded IDs first when they exist.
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
pnpm --filter @repo/modules test -- --runInBand path/to/file.int.spec.ts
pnpm --filter @repo/modules test -- --runInBand --verbose path/to/file.int.spec.ts
git diff --check
```

## Avoid

- Broad full-package test runs before the target spec compiles.
- Mixing unit-test mocking style into DB-backed integration specs.
- Leaving the reason for skipped DB tests implicit.
