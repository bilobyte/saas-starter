# Modules Folder (Dashboard)

## Folder Structure

```sh
module-name/
├── api/
│   ├── index.ts
│   └── <resource>.ts           # API request functions ("use server")
├── hooks/
│   ├── index.ts
│   ├── keys.ts                 # React Query keys
│   ├── queries.ts              # useQuery hooks
│   └── mutations.ts            # useMutation hooks
├── components/
│   ├── index.ts
│   └── <feature>/              # domain-specific UI
├── context/                    # optional
│   ├── <domain>-context.tsx
│   └── <domain>-provider.tsx
├── types.ts                    # local UI types only
├── constants.ts
├── utils.ts
└── index.ts
```

## Helper to init a module

```sh
modulename=""
mkdir -p "$modulename"/{api,hooks,components,context}
touch \
  "$modulename/api/index.ts" \
  "$modulename/hooks/index.ts" \
  "$modulename/hooks/queries.ts" \
  "$modulename/hooks/mutations.ts" \
  "$modulename/hooks/keys.ts" \
  "$modulename/components/index.ts" \
  "$modulename/context/${modulename}-context.tsx" \ # optional
  "$modulename/context/${modulename}-provider.tsx" \ # optional
  "$modulename/types.ts" \
  "$modulename/constants.ts" \
  "$modulename/utils.ts" \
  "$modulename/index.ts"
```

## Conventions

- API functions live in `api/` and use `makeApiRequest` from `apps/dashboard/src/lib/api-client.ts`.
- Hooks in `hooks/` wrap API calls and are the only place to use React Query.
- UI should consume hooks, not API functions directly (unless a server action is required).
- Shared HTTP and DB types live in `@starter/types`. Keep `types.ts` for UI/local types only.
