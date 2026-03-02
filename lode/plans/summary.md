# Planning Summary

This section stores the current-state implementation planning model and active plan structure for this repository. Active implementation plan: [todo-crud-implementation.md](todo-crud-implementation.md), with task CRUD stack implemented through tRPC-backed query hooks and Milestone 6 (quality gates) remaining. Related: [../summary.md](../summary.md), [../practices.md](../practices.md), [../project/summary.md](../project/summary.md), [../project/task-query-hooks.md](../project/task-query-hooks.md), [../project/task-ui-flows.md](../project/task-ui-flows.md), [../project/task-trpc-boundary.md](../project/task-trpc-boundary.md).

## Invariants
- Plans are milestone-based.
- Milestones include dependencies and explicit exit criteria.
- Plans should map back to source documents and observed repository state.
- Each active plan gets its own focused file under `lode/plans/`.

## Code Example
```json
{
  "milestone": "Foundation",
  "deliverables": ["project skeleton", "tooling", "quality gates"],
  "exitCriteria": ["build passes", "tests pass"]
}
```

## Diagram
```mermaid
flowchart LR
    P[Plan Inputs] --> M1[Milestone 1]
    M1 --> M2[Milestone 2]
    M2 --> M3[Milestone 3: Zod Validation Complete]
    M3 --> M4[Milestone 4: Query Hooks Complete]
    M4 --> M5[Milestone 5: UI Flows Complete]
    M5 --> M6[Milestone 6: Quality Gates]
    M6 --> R[Release]
```
