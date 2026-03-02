# CRUD To-Do App Implementation Plan

Based on `docs/plan.md` and the current codebase state.

## Current State

- The architecture target is fullstack TanStack Start with a layered design (UI -> Query -> tRPC -> service -> SQLite).
- The project currently has starter routing and TanStack Query wiring.
- `src/routes/index.tsx` now contains integrated task CRUD UI flows backed by tRPC mutations/queries.
- Reusable UI primitives already exist in `src/components/ui/`.
- Milestones 1-5 are implemented (`src/types/`, `src/db/`, `src/services/`, `src/trpc/`, `src/routes/trpc/`, `src/validation/`, `src/hooks/`, feature components under `src/components/`).
- Remaining planned area is quality gates and hardening.

## Milestones

### Milestone 1 - Domain and Persistence Foundation

Status: done.

- Add `src/types/task.ts` with task domain types and mapping helpers.
- Add `src/db/sqlite.ts` with DB bootstrap and table initialization.
- Add `src/services/task.service.ts` with `getAllTasks`, `createTask`, `updateTask`, `deleteTask`.
- Add and configure SQLite runtime dependency.

Exit criteria:
- Tasks table is created with expected schema.
- Service methods convert `is_done` <-> boolean correctly.
- `createdAt`/`updatedAt` behavior is enforced in one place.

Progress notes:
- Domain types and mapper helpers are implemented in `src/types/task.ts`.
- SQLite bootstrap and `tasks` schema initialization are implemented in `src/db/sqlite.ts`.
- Service-layer CRUD with centralized timestamp handling is implemented in `src/services/task.service.ts`.
- SQLite dependencies are installed and configured in `package.json` (`sqlite`, `sqlite3`, `pnpm.onlyBuiltDependencies`).

### Milestone 2 - API Layer and Contracts

Status: done.

- Implement task endpoints for:
  - `GET /api/tasks`
  - `POST /api/tasks`
  - `PUT /api/tasks/:id`
  - `DELETE /api/tasks/:id`
- Keep handlers thin and delegate to service layer.
- Add lightweight request validation.

Exit criteria:
- All CRUD endpoints work for valid and invalid inputs.
- API responses are consistent for success and error paths.

Progress notes:
- Implemented `src/routes/api/tasks.ts` with `GET /api/tasks` and `POST /api/tasks`.
- Implemented `src/routes/api/tasks.$id.ts` with `PUT /api/tasks/:id` and `DELETE /api/tasks/:id`.
- Added `src/routes/api/-shared.ts` for shared JSON parsing, validation, and response formatting.
- Response contract is unified as `{ success: true, data }` and `{ success: false, error: { code, message, details? } }`.

### Milestone 3 - Validation Standardization (Zod)

Status: done.

- Add `zod` as the source of truth for API payload validation.
- Create shared task schemas (create/update/request params) in a dedicated module.
- Replace ad-hoc/lightweight route validation with Zod parsing and structured field errors.
- Keep response envelope unchanged while improving validation detail consistency.

Exit criteria:
- `POST /api/tasks` and `PUT /api/tasks/:id` validation is driven by Zod schemas.
- Validation errors are deterministic and map cleanly to the existing error response contract.
- Schema definitions are reusable by future client form validation work.

Progress notes:
- Added `src/validation/task.ts` with shared Zod schemas for create/update payloads and `:id` route params.
- Replaced lightweight/manual request validation in `src/routes/api/-shared.ts` with schema-driven `safeParse` validation.
- Added deterministic field-error mapping from Zod issues into the existing API error `details` contract.
- Updated `src/routes/api/tasks.$id.ts` to validate route params with shared Zod schema before update/delete service calls.

### Milestone 4 - Client Data Hooks (TanStack Query)

Status: done.

- Implement `src/hooks/useTasks.ts` with:
  - list query (`["tasks"]`)
  - create/update/delete mutations
- Standardize cache invalidation after mutations.

Exit criteria:
- UI can consume one hook module for all task server-state operations.
- Mutation success and failure states are exposed reliably.

Progress notes:
- Added `src/hooks/useTasks.ts` with a standardized `tasksQueryKey` (`["tasks"]`) and `useTasks()` as the single client server-state module.
- Implemented list query plus create/update/delete mutations using TanStack Query.
- Added consistent cache invalidation on mutation success via `queryClient.invalidateQueries({ queryKey: ["tasks"] })`.
- Added shared API response parsing with typed `ApiClientError` to expose mutation failures (status, code, message, and field-level validation details).

### Milestone 5 - UI and UX Flows

Status: done.

- Build `TaskList`, `TaskItem`, `TaskModal`, and `DeleteConfirmDialog` components.
- Integrate into `src/routes/index.tsx`.
- Use TanStack Form for create/edit validation.
- Add toast feedback for create/update/delete/error states.

Exit criteria:
- Add/edit/delete flows match the product plan.
- Loading, empty, and error states are handled.
- Styling follows the documented palette (`#262626`, `#F8F3E1`, `#FF7F11`).

Progress notes:
- Added `src/components/TaskList.tsx` and `src/components/TaskItem.tsx` to render list/loading/empty/error states and item actions (toggle done, edit, delete).
- Added `src/components/TaskModal.tsx` using TanStack Form for create/edit with title and due-date validation.
- Added `src/components/DeleteConfirmDialog.tsx` for destructive confirmations and `src/components/ToastStack.tsx` for success/error feedback.
- Integrated all flows into `src/routes/index.tsx` with task hooks, modal/dialog state, mutation wiring, and palette-aligned page styling.

### Milestone 6 - Quality Gates and Hardening

Status: pending.

- Add tests for service logic and API behavior.
- Add basic UI smoke tests for list rendering and modal submission.
- Run and pass `pnpm check`, `pnpm test`, and `pnpm build`.
- Update README with setup and DB notes.

Exit criteria:
- Type, lint, test, and build checks pass.
- Core CRUD behavior is stable in both empty and populated DB states.

## Execution Order

1. Milestone 1
2. Milestone 2
3. Milestone 3
4. Milestone 4
5. Milestone 5
6. Milestone 6
