# Practices

This project uses plan-first execution: analyze requirements docs, inspect current structure, then produce milestone-oriented implementation plans. Related: [summary.md](summary.md), [lode-map.md](lode-map.md), [plans/summary.md](plans/summary.md).

## Contracts
- Keep plans actionable with clear scope and dependencies.
- Tie each milestone to concrete deliverables and acceptance criteria.
- Keep `lode/` updated after behavior or structure changes.

## Lessons Learned
- Structured milestones reduce drift between intent and implementation.

## Code Example
```md
## Milestone N - Name
- Goal:
- Deliverables:
- Risks:
- Exit criteria:
```

## Diagram
```mermaid
flowchart TD
    A[Analyze requirements] --> B[Inspect codebase]
    B --> C[Draft milestones]
    C --> D[Define exit criteria]
    D --> E[Execute]
```
