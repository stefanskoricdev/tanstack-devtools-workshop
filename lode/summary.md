# Project Summary

This repository currently centers on a plan-driven CRUD to-do app build: `docs/plan.md` defines target architecture (including Zod as shared schema source of truth), and the implemented stack now uses task domain types, SQLite bootstrapping, async service-layer CRUD logic backed by `sqlite` + `sqlite3`, a typed tRPC boundary (`src/trpc/router.ts`, `src/routes/trpc/$trpc.ts`) for task CRUD procedures plus single-task lookup (`tasks.get`), shared schema-driven validation in `src/validation/task.ts`, and TanStack Query task data flows where `src/queries/tasks.ts` owns shared list/detail query options and cache invalidation, `src/hooks/useTasks.ts` composes home-page mutation state for UI consumers, route loaders prefetch list/detail queries (`src/routes/index.tsx`, `src/routes/tasks/$taskId.tsx`), and `src/router.tsx` enables full SSR cache dehydrate/hydrate wiring via `setupRouterSsrQueryIntegration(...)` on a shared query client (request-scoped on SSR, singleton in browser). `src/trpc/client.ts` creates an isomorphic tRPC client (`unstable_localLink` on server, `httpBatchStreamLink` on browser at `/trpc`) so route loaders and hooks remain runtime-agnostic without SSR URL-derivation logic. Full UI flows now include list/loading/empty/error states, create/edit modal flows on `/`, direct task-detail editing at `/tasks/$taskId`, delete confirmation, and toast feedback; task service operations still include a fixed 2000ms artificial delay for demonstration behavior. The AI memory system lives in `lode/` and must stay synchronized with the codebase as the source of truth evolves. Related: [lode-map.md](lode-map.md), [plans/summary.md](plans/summary.md), [project/summary.md](project/summary.md), [project/task-query-hooks.md](project/task-query-hooks.md), [project/task-ui-flows.md](project/task-ui-flows.md), [project/task-detail-page.md](project/task-detail-page.md), [project/task-service-latency.md](project/task-service-latency.md), [project/task-trpc-boundary.md](project/task-trpc-boundary.md).

## Invariants
- `lode/` is the persistent AI memory for this repository.
- Source code remains the final truth when docs and code diverge.
- Planning outputs should be milestone-based and implementation-focused.

## Code Example
```bash
# Typical workflow sequence
read docs/plan.md
inspect repository structure
produce milestone implementation plan
update lode/ entries
```

## Diagram
```mermaid
flowchart LR
    A[docs/plan.md] --> B[Implementation Plan]
    C[Repository Structure] --> B
    B --> D[lode/plans/summary.md]
    D --> E[Execution Work]
```
