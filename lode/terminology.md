# Terminology

- lode - AI-owned persistent project memory under `lode/`.
- lode map - Index file at `lode/lode-map.md` linking all knowledge files.
- invariant - A condition that must always remain true.
- contract - Input/output behavior that implementation must preserve.
- milestone - A checkpoint with measurable deliverables.
- implementation plan - Ordered phases describing how to deliver scoped work.
- zod schema - Runtime-validated TypeScript-first schema used to parse and validate API/form inputs.
- query key - TanStack Query cache identity tuple (here standardized as `["tasks"]` for task list state).
- query options factory - a plain function returning `queryOptions(...)` that shares query configuration across hooks and imperative query client usage.
- tRPC procedure - Typed server operation exposed under a router namespace and invoked over `/trpc` transport.
- tRPC router - Server-side composition of procedures (here `appRouter` with `tasks` namespace).

Related: [summary.md](summary.md), [practices.md](practices.md), [plans/summary.md](plans/summary.md).

## Code Example
```ts
type Milestone = {
  name: string;
  deliverables: string[];
  exitCriteria: string[];
};
```

## Diagram
```mermaid
graph TD
    T[Terminology] --> L[lode]
    T --> M[milestone]
    T --> I[invariant]
    T --> C[contract]
```
