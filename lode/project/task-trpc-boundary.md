# Task tRPC Boundary

Task server communication uses tRPC instead of REST routes: `src/trpc/router.ts` defines `tasks.list`, `tasks.get`, `tasks.create`, `tasks.update`, and `tasks.delete`; `src/routes/trpc/$trpc.ts` exposes the fetch adapter transport endpoint; and `src/trpc/client.ts` provides a shared client consumed by query/mutation helpers using an isomorphic setup (`unstable_localLink` on server and `httpBatchStreamLink` on browser). Related: [summary.md](summary.md), [task-query-hooks.md](task-query-hooks.md), [task-detail-page.md](task-detail-page.md), [task-service-latency.md](task-service-latency.md), [../plans/todo-crud-implementation.md](../plans/todo-crud-implementation.md).

## Invariants
- Task CRUD procedures live under the `tasks` router namespace.
- Single-task lookups are read through `tasks.get` with `{ id }` input.
- Procedure input validation always reuses `src/validation/task.ts` schemas.
- Not-found get/update/delete procedures throw `TRPCError` with `code: "NOT_FOUND"`.
- Transport endpoint stays `/trpc` and is served by `src/routes/trpc/$trpc.ts`.
- Browser-side transport uses `httpBatchStreamLink` to `/trpc`; server-side calls execute through `unstable_localLink` against `appRouter`.

## Contracts
- `tasks.list` returns `Task[]`.
- `tasks.get` accepts `{ id: string }` and returns `Task`.
- `tasks.create` accepts `CreateTaskInput` and returns `Task`.
- `tasks.update` accepts `{ id: string; data: UpdateTaskInput }` and returns `Task`.
- `tasks.delete` accepts `{ id: string }` and returns `{ deleted: true }`.

## Code Example
```ts
const taskRouter = t.router({
  list: t.procedure.query(() => getAllTasks()),
  get: t.procedure
    .input(taskIdParamsSchema)
    .query(async ({ input }) => {
      const task = await getTaskById(input.id);
      if (!task) throw new TRPCError({ code: "NOT_FOUND", message: "Task not found." });
      return task;
    }),
  create: t.procedure.input(createTaskInputSchema).mutation(({ input }) => createTask(input)),
  update: t.procedure
    .input(z.object({ id: taskIdParamsSchema.shape.id, data: updateTaskInputSchema }))
    .mutation(({ input }) => updateTask(input.id, input.data)),
});
```

## Diagram
```mermaid
flowchart LR
    UI[Task UI] --> H[useTasks]
    H --> Q[src/queries/tasks.ts]
    Q --> C[src/trpc/client.ts]
    C --> R[/trpc/$trpc route]
    R --> T[src/trpc/router.ts tasks procedures]
    T --> S[src/services/task.service.ts]
    H --> D[src/routes/tasks/$taskId.tsx]
```
