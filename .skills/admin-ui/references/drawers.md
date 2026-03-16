# Drawer Guidelines (Admin)

## Mandatory rules

1. Always use `zod` + `react-hook-form` (`useForm`) for drawer forms.
2. Always wire writes through mutation hooks from `modules/**/hooks` (not direct API calls in drawer components).

## Form setup

- Define a local `zod` schema in the drawer file.
- Infer form values via `z.infer<typeof schema>`.
- Initialize `useForm` with `zodResolver(schema)`.
- Provide `defaultValues` from the incoming entity props.
- When drawer opens with new data, call `form.reset(...)` in `useEffect`.

## UI composition

- Use shared UI primitives:
  - `Drawer` from `@/components/ui/drawer`
  - `Form`, `FormField`, `FormItem`, `FormLabel`, `FormControl`, `FormMessage`
- Prefer form-controlled components over local `useState` for field values.
- Keep body scrollable and footer fixed (`flex` column layout with `Drawer.Body` + `Drawer.Footer`).

## Submit behavior

- Use `form.handleSubmit(onSubmit)`.
- Use `mutation.mutateAsync(...)` inside `onSubmit`.
- Close drawer only on success (`onOpenChange(false)`).
- Disable submit while mutation is pending.
- Show loading indicator in submit button (`Loader2` spinner pattern).

## Data flow and boundaries

- Drawer is presentation + form orchestration only.
- Business/data operations belong in `modules/**/hooks/{mutations,queries}.ts`.
- Keep payload mapping explicit in `onSubmit` (map form fields -> API input shape).
- Do not bypass hooks with inline fetch/axios calls.

## Errors and validation

- Put all field validation in `zod`.
- Render field-level errors using `FormMessage`.
- Avoid `alert`-style validation; use schema messages.

## Preferred pattern reference

- Use `variant-drawer` and `edit-category-drawer` as the default implementation style for new drawers.

## Nice to have

- auto focus first input field when drawer opens
