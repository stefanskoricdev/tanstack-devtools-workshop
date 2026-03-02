# tRPC Migration Plan

This plan replaces the task REST endpoints with a typed tRPC boundary while preserving the existing service layer, SQLite persistence, and task UI behavior.

## Scope

- Replace `/api/tasks` and `/api/tasks/:id` handlers with `tasks` tRPC procedures.
- Keep `src/services/task.service.ts` as the business logic source of truth.
- Keep Zod schemas in `src/validation/task.ts` as shared validation contracts.
- Preserve existing task UI flows and TanStack Query invalidation behavior.

## Phases

### Phase 1 - Foundation

- Install `@trpc/server`, `@trpc/client`, and `@trpc/react-query`.
- Add tRPC context, app router, and fetch adapter route at `/trpc/$trpc`.

Exit criteria:

- `tasks` tRPC namespace is reachable through `/trpc` transport.

### Phase 2 - Task Procedure Parity

- Implement procedures under `tasks`:
  - `list`
  - `create`
  - `update`
  - `delete`
- Reuse task Zod schemas for all procedure inputs.
- Preserve not-found behavior with typed tRPC errors.

Exit criteria:

- All CRUD actions behave the same as the previous REST handlers.

### Phase 3 - Client Integration

- Replace REST fetch helpers with tRPC client calls.
- Keep shared query options/invalidation contracts in `src/queries/tasks.ts`.
- Keep `useTasks` as the UI-facing API for list and mutations.

Exit criteria:

- Home route and UI components keep the same loading/error/success flows.

### Phase 4 - REST Decommission

- Remove `src/routes/api/tasks.ts` and `src/routes/api/tasks.$id.ts`.
- Remove no-longer-needed shared REST response helpers.

Exit criteria:

- No task CRUD behavior depends on REST endpoints.

## Verification

- Run `pnpm check`.
- Run `pnpm test`.
- Run `pnpm build`.

## Diagram

```mermaid
flowchart LR
    UI[Task UI] --> Q[useTasks + TanStack Query]
    Q --> C[tRPC client]
    C --> R[/trpc/$trpc route]
    R --> P[tasks procedures]
    P --> S[task.service.ts]
    S --> DB[(SQLite)]
```
