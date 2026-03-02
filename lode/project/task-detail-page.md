# Task Detail Page

The route `src/routes/tasks/$taskId.tsx` is the dedicated single-task experience. It prefetches one task with `taskDetailsQueryOptions(taskId)`, renders a predefined editable form (title, description, due date, done status), allows updates through `tasks.update`, and supports destructive deletion via `DeleteConfirmDialog` before calling `tasks.delete`. Related: [summary.md](summary.md), [task-ui-flows.md](task-ui-flows.md), [task-query-hooks.md](task-query-hooks.md), [task-trpc-boundary.md](task-trpc-boundary.md).

## Invariants
- The detail page always resolves task identity from route params (`taskId`).
- Form inputs are prefilled from the fetched task and submitted as `UpdateTaskInput`.
- Delete action is always confirmation-gated and navigates back to `/` after success.
- The detail route and home route share cache invalidation through `invalidateTasksQuery(queryClient)`.

## Contracts
- Route loader prefetches with `context.queryClient.ensureQueryData(taskDetailsQueryOptions(taskId))` in both SSR and client runtimes.
- Task load errors are surfaced with retry UI; mutation errors are surfaced via toast and inline message.
- Home list navigation to this route is through `TaskItem` title links (`to="/tasks/$taskId"`).

## Code Example
```tsx
export const Route = createFileRoute("/tasks/$taskId")({
	loader: async ({ context, params }) => {
		return context.queryClient.ensureQueryData(
			taskDetailsQueryOptions(params.taskId),
		);
	},
	component: TaskDetailsPage,
});
```

## Diagram
```mermaid
flowchart TD
    A[/tasks/$taskId route] --> B[taskDetailsQueryOptions(taskId)]
    B --> C[tasks.get query]
    A --> D[Predefined editable form]
    D --> E[tasks.update mutation]
    A --> F[DeleteConfirmDialog]
    F --> G[tasks.delete mutation]
    E --> H[invalidateTasksQuery]
    G --> H
    G --> I[Navigate to /]
```
