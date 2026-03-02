# CRUD To-Do Implementation Plan

Target: deliver the architecture described in `docs/plan.md` on top of the current starter baseline. Related: [summary.md](summary.md), [../project/summary.md](../project/summary.md), [../practices.md](../practices.md).

## Scope and Constraints
- Keep TanStack Start + TanStack Router + TanStack Query architecture with tRPC transport.
- Add SQLite persistence with a dedicated service layer.
- Build task CRUD UI using existing `shadcn/ui` primitives.
- Preserve existing query provider and root shell wiring in `src/routes/__root.tsx`.

## Milestone 1 - Domain and Persistence Foundation
- Status: complete.
- Goal: establish task model, storage, and service contracts.
- Deliverables:
  - `src/types/task.ts` task type and mapping helpers.
  - `src/db/sqlite.ts` connection bootstrap and table initialization.
  - `src/services/task.service.ts` CRUD methods (`getAllTasks`, `createTask`, `updateTask`, `deleteTask`).
  - Dependency decision and install (`sqlite` wrapper with `sqlite3` driver for runtime compatibility).
- Exit criteria:
  - Tasks table auto-creates with expected schema.
  - Service methods return correct shapes and convert `is_done` <-> boolean.
  - Timestamp behavior is centralized in service layer.
- Risks:
  - Native SQLite package compatibility with current runtime/deploy target.

## Milestone 2 - tRPC Layer and Contracts
- Status: complete.
- Goal: expose stable typed procedures with thin handlers.
- Deliverables:
  - `src/trpc/router.ts` for task procedures (`list`, `create`, `update`, `delete`).
  - `src/routes/trpc/$trpc.ts` fetch adapter transport endpoint.
  - Shared schema validation reused from `src/validation/task.ts`.
  - Typed not-found and validation errors through tRPC.
- Exit criteria:
- All four CRUD procedures respond correctly for happy path and invalid input.
- Procedure handlers defer business logic to service layer.
- Procedure contracts align with UI and hook expectations.
- Implemented state:
  - `src/trpc/router.ts` defines `tasks.list`, `tasks.create`, `tasks.update`, and `tasks.delete`.
  - `src/routes/trpc/$trpc.ts` provides `GET`/`POST` transport at `/trpc` via `fetchRequestHandler`.
  - `src/trpc/client.ts` provides a shared typed client using `httpBatchLink`.
  - `src/hooks/useTasks.ts` and `src/queries/tasks.ts` consume procedures instead of REST handlers.
- Risks:
   - File-based API route naming differences in current TanStack Start version.

## Milestone 3 - Validation Standardization with Zod
- Status: complete.
- Goal: make server-side input validation schema-driven and reusable.
- Deliverables:
  - Add `zod` dependency and define task-focused schemas in a shared validation module (for create/update bodies and route params).
- Use task schemas directly as tRPC input validators for task procedures.
  - Keep existing response envelope while normalizing validation error details into consistent field-level output.
  - Ensure schema definitions are reusable by future client forms.
- Exit criteria:
   - `tasks.create`, `tasks.update`, and task id inputs parse and validate with Zod schemas.
   - Invalid payloads return deterministic tRPC validation errors.
   - Validation logic no longer duplicates rules across handlers.
- Implemented state:
   - `src/validation/task.ts` defines shared `createTaskInputSchema`, `updateTaskInputSchema`, and `taskIdParamsSchema`.
   - `src/trpc/router.ts` wires `createTaskInputSchema`, `updateTaskInputSchema`, and `taskIdParamsSchema` to procedures.
   - Task id parsing is shared between update/delete procedure inputs.
- Risks:
   - Mismatch between current lightweight validator behavior and Zod error shape may require compatibility mapping.

## Milestone 4 - Client Data Hooks and Query Workflows
- Status: complete.
- Goal: centralize server-state behavior for tasks.
- Deliverables:
  - `src/hooks/useTasks.ts` containing list query + create/update/delete mutations.
  - Query key standardization (`["tasks"]`) and invalidation strategy.
  - Optional optimistic toggle for done-state changes if complexity stays low.
- Exit criteria:
  - UI consumers can render tasks and trigger all mutations through one hook module.
  - Mutation success invalidates or updates cache reliably.
  - Error states are surfaced for toast/reporting.
- Implemented state:
  - `src/hooks/useTasks.ts` defines `tasksQueryKey = ["tasks"]` as the shared cache key.
  - `useTasks()` exposes list query and create/update/delete mutations from one module.
  - Mutation `onSuccess` handlers invalidate the task list cache through `queryClient.invalidateQueries`.
  - tRPC client calls are centralized through `getTrpcClient()` and surface typed `TRPCClientError` values to UI consumers.

## Milestone 5 - Task Management UI and UX Flows
- Status: complete.
- Goal: deliver full create/edit/delete interactions on `/`.
- Deliverables:
  - `src/components/TaskList.tsx` and `src/components/TaskItem.tsx`.
  - `src/components/TaskModal.tsx` using TanStack Form for create/edit.
  - `src/components/DeleteConfirmDialog.tsx` for destructive confirmation.
  - `src/routes/index.tsx` integration of list, dialogs, and loading/empty/error states.
  - Apply palette from `docs/plan.md` (`#262626`, `#F8F3E1`, `#FF7F11`) to keep visual direction consistent.
- Exit criteria:
  - Add/edit/delete flows match the documented UX sequence.
  - Form validation blocks invalid title/date.
  - Toaster feedback appears for success and failure states.
- Implemented state:
  - `src/components/TaskList.tsx` renders loading, empty, error, and populated task states.
  - `src/components/TaskItem.tsx` handles per-task toggle/edit/delete action UX.
  - `src/components/TaskModal.tsx` uses TanStack Form for create/edit with title and due-date validation.
  - `src/components/DeleteConfirmDialog.tsx` handles destructive confirmation before delete mutation.
  - `src/components/ToastStack.tsx` displays success/error notifications for mutation outcomes.
  - `src/routes/index.tsx` integrates hook state and all CRUD UI flows with the target palette.

## Milestone 6 - Quality Gates and Hardening
- Status: pending.
- Goal: make the feature production-ready for this repo baseline.
- Deliverables:
   - Tests for service layer and at least one tRPC procedure integration path.
  - Basic UI smoke test for task list render and modal submit behavior.
  - Run `pnpm check`, `pnpm test`, and `pnpm build` cleanly.
  - README section documenting setup and SQLite file location.
- Exit criteria:
  - CI-equivalent local quality commands pass.
  - No TypeScript or lint regressions introduced.
  - Initial data + empty state both behave predictably.

## Suggested Execution Order
1. Milestone 1 (persistence foundation)
2. Milestone 2 (API contracts)
3. Milestone 3 (Zod validation standardization)
4. Milestone 4 (query hooks)
5. Milestone 5 (UI)
6. Milestone 6 (quality)

## Code Example
```ts
// Milestone 1 contract sketch
export interface TaskService {
  getAllTasks(): Promise<Task[]>;
  createTask(input: CreateTaskInput): Promise<Task>;
  updateTask(id: string, input: UpdateTaskInput): Promise<Task>;
  deleteTask(id: string): Promise<void>;
}
```

## Diagram
```mermaid
flowchart LR
    M1[Foundation] --> M2[API]
    M2 --> M3[Zod Validation]
    M3 --> M4[Hooks]
    M4 --> M5[UI]
    M5 --> M6[Quality Gates]
```
