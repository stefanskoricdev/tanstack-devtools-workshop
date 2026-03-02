# TanStack Devtools Demo

This repository is a demo project intended to showcase how TanStack Devtools helps you visualize what happens internally while using TanStack Query, TanStack Router, and TanStack Form.

## What This Demo Visualizes

- Query lifecycle and cache behavior (fetching, stale/fresh, invalidation, refetching)
- Router state and navigation transitions across file-based routes
- Form state internals, validation flow, and submit lifecycle

## Architecture

The app follows a layered flow:

`UI -> TanStack Query -> tRPC/API -> service -> SQLite`

## Getting Started

```bash
pnpm install
pnpm dev
```

## Scripts

```bash
pnpm test
pnpm check
pnpm build
```
