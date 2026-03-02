# Task UI Flows

This file documents task UI behavior across the home route and detail route: `/` handles list rendering with create/edit modal flows, and `/tasks/$taskId` provides a predefined editable task form with update/delete actions. Related: [summary.md](summary.md), [task-query-hooks.md](task-query-hooks.md), [task-detail-page.md](task-detail-page.md), [../plans/todo-crud-implementation.md](../plans/todo-crud-implementation.md).

## Invariants
- Home route (`src/routes/index.tsx`) owns list-centric CRUD interactions and modal state.
- Detail route (`src/routes/tasks/$taskId.tsx`) owns single-task form editing and delete confirmation state.
- Create and edit forms are both handled by `TaskModal` with TanStack Form validators.
- Delete is always gated by `DeleteConfirmDialog` before mutation execution.
- Success and failure feedback always emits through `ToastStack`.

## Contracts
- `TaskList` receives tasks plus loading/error/empty state flags and action callbacks.
- `TaskItem` emits `onToggleDone`, `onEdit`, and `onDelete` using the current `Task` object.
- `TaskItem` title links to `/tasks/$taskId` for direct page-level editing.
- `TaskModal` modes:
  - `create` -> submit payload `CreateTaskInput`
  - `edit` -> submit payload `UpdateTaskInput`
- Palette anchor colors in route/UI classes are `#262626`, `#F8F3E1`, and `#FF7F11`.
- Error toast effects in `src/routes/index.tsx` depend on a memoized `pushToast` callback to satisfy exhaustive hook dependencies without rerun churn.

## Code Example
```tsx
<TaskModal
  open={isCreateOpen}
  mode="create"
  onOpenChange={setIsCreateOpen}
  onSubmit={handleCreateSubmit}
/>
```

## Diagram
```mermaid
flowchart TD
    L[TaskList] --> I[TaskItem actions]
    I --> E[Edit -> TaskModal]
    I --> D[Delete -> DeleteConfirmDialog]
    I --> T[Toggle done -> update mutation]
    E --> M[create/update mutation]
    D --> X[delete mutation]
    M --> S[ToastStack success/error]
    X --> S
    I --> V[Title link -> /tasks/$taskId]
    V --> F[Inline detail form update/delete]
```
