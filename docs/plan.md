# 🏗 Technical Overview – CRUD To-Do App

## 1. Architecture Style

**Fullstack TypeScript application** using:

- **TanStack Start** → fullstack React framework (server + client)
- **TanStack Router** → routing
- **TanStack Query** → server state management
- **TanStack Form** → form state & validation
- **Zod** → shared schema validation for API and forms
- **shadcn/ui** → UI components
- **SQLite** → persistent storage

### Architectural Pattern

We’ll use:

- **Layered architecture**
- Thin route handlers
- Dedicated service layer
- SQLite persistence layer
- Client-driven data fetching with React Query

```
UI (React + shadcn)
   ↓
TanStack Query (data fetching / cache)
   ↓
TanStack Start server functions / tRPC transport
   ↓
Service layer
   ↓
SQLite (database)
```

---

# 🗄 Data Model

## Task Entity

```ts
Task {
  id: string (uuid)
  title: string
  description: string
  isDone: boolean
  dueAt: datetime
  createdAt: datetime
  updatedAt: datetime
}
```

### SQLite Table

```sql
CREATE TABLE tasks (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  is_done INTEGER NOT NULL DEFAULT 0,
  due_at TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
```

### Notes

- `is_done` stored as INTEGER (0/1)
- Timestamps stored as ISO string (UTC)
- `created_at` and `updated_at` handled in service layer

---

# 🧠 Backend Design (TanStack Start)

We’ll implement typed tRPC procedures under `tasks`:

| Procedure      | Purpose         |
| -------------- | --------------- |
| `tasks.list`   | Fetch all tasks |
| `tasks.create` | Create task     |
| `tasks.update` | Update task     |
| `tasks.delete` | Delete task     |

---

## Service Layer

Create `task.service.ts`:

```ts
getAllTasks();
createTask(data);
updateTask(id, data);
deleteTask(id);
```

### Responsibilities

- Validation with shared Zod schemas (reused across API and forms)
- Set timestamps
- Convert boolean ↔ integer
- Handle DB access

This keeps route files clean and scalable.

---

# 🔄 Client-Side State Architecture

## Why TanStack Query?

Because tasks are **server state**, not local state.

Benefits:

- Caching
- Background refetch
- Optimistic updates (optional)
- Automatic loading/error states
- Invalidation after mutations

---

# 📡 React Query Structure

### Query

```ts
useQuery({
  queryKey: ["tasks"],
  queryFn: fetchTasks,
});
```

### Mutations

```ts
useMutation({
  mutationFn: createTask,
  onSuccess: () => {
    queryClient.invalidateQueries(["tasks"]);
    toast.success("Task created successfully");
  },
});
```

Same structure for update & delete.

---

# 🖥 UI Architecture

## Pages

### `/`

Main Tasks Page

Components:

- `<TaskList />`
- `<AddTaskButton />`
- `<TaskModal />`
- `<DeleteConfirmModal />`

---

# 🧩 Component Breakdown

## 1️⃣ TaskList

- Fetches tasks via React Query
- Displays:
  - Title
  - Description
  - Due date
  - Done checkbox
  - Edit button
  - Delete button

---

## 2️⃣ Task Modal (Create / Edit)

Reusable modal component:

```ts
<TaskModal
  mode="create" | "edit"
  task?: Task
/>
```

### Uses:

- shadcn `Dialog`
- TanStack Form

### Behavior

#### Create Mode

- Empty inputs
- On submit → POST mutation
- Close modal
- Show success toaster

#### Edit Mode

- Pre-filled values
- On submit → PUT mutation
- Close modal
- Show success toaster

---

# 📝 Form Design (TanStack Form)

Fields:

- title (required)
- description
- isDone (checkbox)
- dueAt (datetime-local input)

Validation:

- title: min 1 char
- dueAt: must be valid date

Schema source of truth:

- Define task input schemas with Zod and reuse them in API route parsing and TanStack Form validators.
- Keep API error payloads consistent by mapping Zod field errors into the existing response envelope.

Example validation:

```ts
title: {
  validators: {
    onChange: ({ value }) => (!value ? "Title is required" : undefined);
  }
}
```

---

# 🗑 Delete Flow

1. User clicks delete
2. Open `ConfirmDialog`
3. If confirmed:
   - call delete mutation
   - invalidate tasks
   - show toast

---

# 🔔 Toast System

Use shadcn `toast` or `sonner`.

Show toasts for:

- Task created
- Task updated
- Task deleted
- Error cases

---

# 🎨 Design System

## Color Palette

| Role  | Color     |
| ----- | --------- |
| Dark  | `#262626` |
| Light | `#F8F3E1` |
| Brand | `#FF7F11` |

---

## Theme Strategy

### Background

- App background → `#F8F3E1`
- Cards → white or slightly darker variant

### Primary Actions

- Buttons → `#FF7F11`
- Hover → darker shade of brand

### Text

- Primary text → `#262626`
- Muted text → gray-600 equivalent

---

## Component Styling (shadcn)

- Buttons → brand background
- Dialog → rounded-lg
- Cards → soft shadow
- Checkboxes when checked → brand color

---

# 🔁 UX Flow Summary

## Load Page

- `useQuery(['tasks'])`
- Show loading skeleton
- Render task list

---

## Add Task

1. Click "Add Task"
2. Open modal
3. Submit form
4. Mutation runs
5. Invalidate `tasks`
6. Close modal
7. Show success toast

---

## Edit Task

1. Click Edit
2. Modal opens with predefined values
3. Submit
4. Mutation
5. Invalidate
6. Close modal
7. Show toast

---

## Delete Task

1. Click Delete
2. Confirmation dialog
3. Confirm
4. Mutation
5. Invalidate
6. Toast

---

# ⚙️ Folder Structure

```bash
src/
 ├── routes/
 │   ├── index.tsx
 │   └── api/
 │       └── tasks.ts
 │
 ├── components/
 │   ├── TaskList.tsx
 │   ├── TaskItem.tsx
 │   ├── TaskModal.tsx
 │   └── DeleteConfirmDialog.tsx
 │
 ├── services/
 │   └── task.service.ts
 │
 ├── db/
 │   └── sqlite.ts
 │
 ├── hooks/
 │   └── useTasks.ts
 │
 └── types/
     └── task.ts
```

---

# 🔐 Data Consistency Strategy

Minimal app, but still:

- Always update `updatedAt`
- Invalidate queries after mutations
- Optionally:
  - Use optimistic updates for better UX
  - Rollback on error

---

# 🚀 Future Scalability Considerations

Even if simple now:

- Add pagination support
- Add filtering (done / not done)
- Add sorting (due date)
- Add user authentication
- Extract API into separate backend later

---

# 🧠 Why This Architecture Is Clean

- Clear separation of concerns
- Scalable folder structure
- Server state handled correctly
- UI not tightly coupled to DB
- Reusable modal for create/edit
- Clean UX flow
- Easy to extend
