# Project Domain Summary

This domain file captures repository-level architecture signals and how planned work maps to implementation areas. Current state is a TanStack Start app with persistence foundations (task domain types, SQLite bootstrap, task service), a typed tRPC boundary for task CRUD plus single-task lookup under `/trpc`, shared Zod-driven validation schemas reused by tRPC procedures, reusable TanStack Query options abstractions under `src/queries/` composed by `src/hooks/useTasks.ts` and route-specific queries, and end-to-end task CRUD UI flows spanning the home route and single-task detail route with SSR+client route-loader prefetching plus router-level query cache dehydrate/hydrate integration from `setupRouterSsrQueryIntegration(...)` in `src/router.tsx`; `src/trpc/client.ts` creates the client isomorphically (`unstable_localLink` on server, `httpBatchStreamLink` on browser) so route loaders stay runtime-agnostic. Related: [../summary.md](../summary.md), [../lode-map.md](../lode-map.md), [../plans/summary.md](../plans/summary.md), [../plans/todo-crud-implementation.md](../plans/todo-crud-implementation.md), [task-query-hooks.md](task-query-hooks.md), [task-ui-flows.md](task-ui-flows.md), [task-detail-page.md](task-detail-page.md), [task-trpc-boundary.md](task-trpc-boundary.md).

## Contracts
- Keep architecture notes aligned with real repository structure.
- Prefer concise module boundaries over implementation history.

## Current Structure Snapshot
- `docs/plan.md` defines the target CRUD to-do architecture and now specifies Zod-backed shared validation across API and form layers.
- `docs/implementation-plan.md` captures executable milestones aligned to current repo state.
- `src/trpc/router.ts` defines the `appRouter` with `tasks` procedures (`list`, `get`, `create`, `update`, `delete`).
- `src/routes/trpc/$trpc.ts` exposes tRPC transport for `GET` and `POST` requests at `/trpc`.
- `src/trpc/client.ts` centralizes typed tRPC client creation via `createIsomorphicFn`, with `unstable_localLink` on server and `httpBatchStreamLink` to `/trpc` on browser.
- `src/validation/task.ts` defines reusable task schemas for create/update bodies and route params.
- `src/queries/tasks.ts` owns task query key/options factories for both list and detail pages, query invalidation helper, and shared tRPC query wiring.
- `src/hooks/useTasks.ts` composes task list reads via `useQuery(tasksQueryOptions())` and exposes task create/update/delete mutations.
- `src/routes/index.tsx` prefetches list data in the route loader through `await context.queryClient.prefetchQuery(tasksQueryOptions())`.
- `src/routes/tasks/$taskId.tsx` prefetches one task via `taskDetailsQueryOptions(taskId)`, renders a predefined editable form, and supports update/delete from a dedicated page.
- `src/router.tsx` installs `@tanstack/react-router-ssr-query` integration so the query cache is dehydrated on SSR and hydrated on the client.
- `src/integrations/tanstack-query/root-provider.tsx` creates request-scoped query clients in SSR and a singleton query client in the browser.
- `src/components/TaskList.tsx`, `src/components/TaskItem.tsx`, `src/components/TaskModal.tsx`, `src/components/DeleteConfirmDialog.tsx`, and `src/components/ToastStack.tsx` implement the `/` page CRUD UI flow.
- `src/components/ui/` contains reusable primitives (`button`, `card`, `input`, etc.).
- `src/integrations/tanstack-query/` contains provider/devtools setup.
- `src/types/task.ts` defines API-safe task types plus DB row mapping helpers.
- `src/db/sqlite.ts` creates `data/tasks.db` and auto-initializes the `tasks` table.
- `src/services/task.service.ts` implements async `getAllTasks`, `getTaskById`, `createTask`, `updateTask`, and `deleteTask` with centralized timestamp generation and a fixed 2000ms artificial delay before each operation.
- `package.json` includes `sqlite` + `sqlite3` runtime dependencies and `pnpm.onlyBuiltDependencies` configured for `sqlite3` native binding install.
- Remaining planned implementation areas include quality gates.

## Persistence Contracts
- `is_done` is stored as INTEGER (`0`/`1`) and mapped to `Task.isDone` boolean in `mapTaskRowToTask`.
- `created_at` and `updated_at` are ISO UTC strings and are set by service functions, not by route/UI layers.
- Database schema bootstrap is idempotent through `CREATE TABLE IF NOT EXISTS tasks`.
- DB access is promise-based (`sqlite` wrapper), so tRPC procedures and service contracts are async.

## Code Example
```text
docs/        -> requirements and planning inputs
src/         -> application implementation (if present)
tests/       -> verification and regression checks (if present)
```

## Diagram
```mermaid
graph LR
    D[docs/] --> P[Plan]
    S[src/] --> I[Implementation]
    T[tests/] --> V[Validation]
    P --> I --> V
```
