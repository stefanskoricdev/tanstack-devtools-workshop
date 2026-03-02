# Task Service Latency

The task service in `src/services/task.service.ts` applies a fixed artificial delay before each CRUD operation (`getAllTasks`, `createTask`, `updateTask`, `deleteTask`) to make async loading states visible in demos. Related: [summary.md](summary.md), [task-query-hooks.md](task-query-hooks.md), [task-ui-flows.md](task-ui-flows.md), [../summary.md](../summary.md).

## Invariants
- The delay duration is constant at `2000` ms and shared by all task CRUD service functions.
- Delay runs before database access so all operations expose consistent perceived latency.
- Delay behavior is implemented in the service layer, not duplicated in route handlers or UI hooks.

## Contracts
- `getAllTasks`, `createTask`, `updateTask`, and `deleteTask` each `await` the same delay helper.
- tRPC procedure return/error semantics remain unchanged; only timing changes.
- Existing cache invalidation and toast behavior in `useTasks` and route UI continue unchanged.

## Rationale
- Demo scenarios need reliable loading/pending states for read/write operations.
- Service-layer placement keeps latency behavior centralized and easy to remove after demos.

## Lessons Learned
- A single shared delay helper avoids divergence between CRUD operations over time.
- Keeping artificial latency out of UI code preserves production-like mutation/query contracts.

## Code Example
```ts
const CRUD_DELAY_MS = 2000;

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

export async function createTask(data: CreateTaskInput): Promise<Task> {
  await delay(CRUD_DELAY_MS);
  // ...existing DB logic
}
```

## Diagram
```mermaid
flowchart LR
    UI[Task UI] --> Hooks[useTasks]
    Hooks --> RPC[Task tRPC procedures]
    RPC --> Service[task.service CRUD]
    Service --> Delay[await delay 2000ms]
    Delay --> DB[(SQLite)]
```
