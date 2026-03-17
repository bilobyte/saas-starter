---
name: admin-ui
description: Use when implementing or refactoring UI in apps/dashboard, including drawers, forms, layout composition, and UI interaction patterns. Trigger on requests mentioning drawer/sheet components, form UX, admin page UI structure, or reusable admin UI conventions.
---

# Admin UI

## Overview

Use this skill as a router to the minimum relevant UI guideline reference.
Load only the reference file needed for the current UI task to preserve context.

## Reference Routing

- For drawer implementation or refactors, load `references/drawers.md`.
- For button-specific patterns, load `references/buttons.md`.
- For non-drawer UI work, stay in this file unless additional references are added.
- Do not load all references by default.

## Working Rules

- Keep UI logic declarative and component-driven.
- Re-check nearby existing admin components before introducing a new pattern.
- Prefer incremental changes over broad rewrites.

## Exit Criteria

- The correct reference file is loaded for the task.
- UI changes follow the selected reference guidance.
- Unrelated references are not loaded.
