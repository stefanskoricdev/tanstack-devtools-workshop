# Task Query Hooks

This file defines the current task query abstraction contract: `src/queries/tasks.ts` owns list/detail query key options, cache invalidation helpers, and tRPC query wiring, while `src/hooks/useTasks.ts` composes home-route mutation abstractions through `getTrpcClient()`. Route loaders prefetch into the request-scoped TanStack Query client (`prefetchQuery` for `/`, `ensureQueryData` for `/tasks/$taskId`), and router-level SSR hydration/dehydration is enabled through `setupRouterSsrQueryIntegration(...)` in `src/router.tsx` so client hydration reuses prefetched cache without per-route `initialData` workarounds. `getTrpcClient()` routes SSR calls through `unstable_localLink` and browser calls through `httpBatchStreamLink` so query/mutation calls stay runtime-agnostic. Related: [summary.md](summary.md), [task-trpc-boundary.md](task-trpc-boundary.md), [task-detail-page.md](task-detail-page.md), [../plans/todo-crud-implementation.md](../plans/todo-crud-implementation.md), [../practices.md](../practices.md).

## Invariants
- Task list cache key is always `tasksQueryKey = ["tasks"]`.
- Shared task list query config is always created through `tasksQueryOptions()`.
- Task detail query config is created through `taskDetailsQueryOptions(taskId)` with cache key `[
  ...tasksQueryKey,
  "detail",
  taskId,
]`.
- Route-level prefetch for `/` uses `await context.queryClient.prefetchQuery(tasksQueryOptions())` before render.
- Route-level prefetch for `/tasks/$taskId` uses `context.queryClient.ensureQueryData(taskDetailsQueryOptions(taskId))` in both SSR and client runtimes.
- `src/trpc/client.ts` defines one runtime-agnostic client accessor: local-link execution in SSR and `/trpc` batch-stream transport in the browser.
- `src/router.tsx` calls `setupRouterSsrQueryIntegration({ router, queryClient, wrapQueryClient: false })` to attach router dehydrate/hydrate hooks to the shared query client.
- `src/integrations/tanstack-query/root-provider.tsx` creates a new query client per SSR request and reuses a singleton client in the browser.
- All task mutations invalidate `tasksQueryKey` on success.
- Cache invalidation is centralized in `invalidateTasksQuery(queryClient)`.
- Procedure failures are surfaced as `TRPCClientError` with standard tRPC error shape and message.

## Contracts
- `useTasks()` returns `createTaskMutation`, `updateTaskMutation`, and `deleteTaskMutation`.
- `tasksQueryOptions(options?)` is reusable in route loaders, page-level `useQuery` usage, and imperative query-client APIs; `options.trpcUrl` is an optional browser-side transport override.
- `taskDetailsQueryOptions(taskId, options?)` is reusable in route loaders and detail-page `useQuery` usage; `options.trpcUrl` is an optional browser-side transport override.
- `updateTaskMutation` input shape is `{ id: string; data: UpdateTaskInput }`.
- `deleteTaskMutation` input shape is `id: string`.

## Rationale
- Query options factory abstractions preserve full type inference while avoiding brittle custom-hook option passthrough APIs.
- A single hook module keeps UI components thin and avoids duplicated request/invalidation logic.
- Shared tRPC client usage in `src/queries/tasks.ts` and `src/hooks/useTasks.ts` keeps query and mutation wiring consistent.

## Lessons Learned
- Query config sharing via `queryOptions` composes better than adding arbitrary params to custom hooks.
- Route loader prefetching is safer when it reuses the exact same query options factory as components.

## Code Example
```ts
const { tasksQuery, createTaskMutation, updateTaskMutation, deleteTaskMutation } =
  useTasks();

const options = tasksQueryOptions();
await queryClient.ensureQueryData(options);

const detailOptions = taskDetailsQueryOptions("task-123");
await queryClient.ensureQueryData(detailOptions);

await queryClient.prefetchQuery(tasksQueryOptions());

await createTaskMutation.mutateAsync({
  title: "Write docs",
  dueAt: new Date().toISOString(),
});
```

## Diagram
```mermaid
flowchart LR
    QF[src/queries/tasks.ts] --> O[tasksQueryOptions]
    QF --> TC[getTrpcClient]
    O --> R[Route loader prefetchQuery]
    O --> H[useTasks useQuery]
    QF --> D[taskDetailsQueryOptions]
    D --> P[Task detail route/query]
    R --> S[Router SSR dehydrate and client hydrate]
    H --> M[create/update/delete mutations]
    M --> I[invalidateTasksQuery]
    H --> E[TRPCClientError]
```
