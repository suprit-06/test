# SpendWise MVP File-System Structure

This document shows the current project structure and explains the purpose of each file/folder. Use it as the navigation map before starting the next MVP process.

## Tree View

```text
spendwise-mvp/
├── .env.example
├── .gitkeep
├── docs/
│   ├── mvp-process.md
│   ├── project-structure.md
│   └── spendwise-database-design.md
├── package.json
├── preview/
│   └── index.html
├── prisma/
│   └── schema.prisma
├── scripts/
│   └── preview.mjs
├── src/
│   ├── app.ts
│   ├── config/
│   │   └── env.ts
│   ├── db/
│   │   └── prisma.ts
│   ├── modules/
│   │   ├── analytics/
│   │   │   └── analytics.routes.ts
│   │   ├── health/
│   │   │   └── health.routes.ts
│   │   └── transactions/
│   │       └── transaction.types.ts
│   └── server.ts
├── tests/
│   ├── foundation.test.mjs
│   └── prisma-schema.test.mjs
└── tsconfig.json
```

## Folder Responsibilities

| Path | Responsibility |
| --- | --- |
| `docs/` | Product, architecture, database, process, and project-navigation documentation. |
| `preview/` | Static review preview shown with `npm run preview`. |
| `prisma/` | Prisma ORM schema and future migration files. |
| `scripts/` | Dependency-light developer utility scripts. |
| `src/` | Backend API source code. |
| `src/config/` | Runtime configuration and environment validation. |
| `src/db/` | Database client setup and future data-access utilities. |
| `src/modules/` | Feature modules grouped by domain. |
| `tests/` | Node test files validating the current MVP foundation. |

## File Responsibilities

### Root Files

| File | Purpose |
| --- | --- |
| `.env.example` | Documents required environment variables for local development. |
| `.gitkeep` | Keeps the initially empty repository tracked. |
| `package.json` | Defines package metadata, runtime dependencies, and scripts. |
| `tsconfig.json` | TypeScript compiler configuration for the backend. |

### Documentation Files

| File | Purpose |
| --- | --- |
| `docs/mvp-process.md` | Step-by-step MVP process plan. |
| `docs/project-structure.md` | Current file-system map and ownership guide. |
| `docs/spendwise-database-design.md` | Mature SpendWise database design prompt and SQL/Prisma guidance. |

### Preview Files

| File | Purpose |
| --- | --- |
| `preview/index.html` | Static visual review page for the current MVP foundation. |
| `scripts/preview.mjs` | Local static file server for the preview page. |

### Backend Source Files

| File | Purpose |
| --- | --- |
| `src/app.ts` | Creates and configures the Express app, middleware, and routes. |
| `src/server.ts` | Starts the HTTP server. |
| `src/config/env.ts` | Loads and validates environment variables. |
| `src/db/prisma.ts` | Creates a reusable Prisma client instance. |
| `src/modules/analytics/analytics.routes.ts` | Placeholder analytics routes for a future MVP process. |
| `src/modules/health/health.routes.ts` | Health-check endpoint. |
| `src/modules/transactions/transaction.types.ts` | Shared transaction type constants and TypeScript type. |

### Database and Test Files

| File | Purpose |
| --- | --- |
| `prisma/schema.prisma` | PostgreSQL schema for users, auth, accounts, transactions, budgets, recurring rules, reports, exports, and insights. |
| `tests/foundation.test.mjs` | Validates required files, route registration, and preview setup. |
| `tests/prisma-schema.test.mjs` | Validates Prisma datasource, enums, models, user scoping, mappings, and indexes. |

## Recommended Structure for Upcoming MVP Processes

Use this structure when adding new features so the project remains modular and easy to review.

```text
src/modules/<feature>/
├── <feature>.routes.ts       # Express route definitions
├── <feature>.controller.ts   # Request/response orchestration
├── <feature>.service.ts      # Business logic
├── <feature>.repository.ts   # Prisma/database operations
├── <feature>.schemas.ts      # Zod request validation schemas
└── <feature>.types.ts        # Shared TypeScript types
```

### Next Feature: Authentication

```text
src/modules/auth/
├── auth.routes.ts
├── auth.controller.ts
├── auth.service.ts
├── auth.repository.ts
├── auth.schemas.ts
└── auth.types.ts
```

### Next Feature: Accounts

```text
src/modules/accounts/
├── accounts.routes.ts
├── accounts.controller.ts
├── accounts.service.ts
├── accounts.repository.ts
├── accounts.schemas.ts
└── accounts.types.ts
```

### Next Feature: Transactions

```text
src/modules/transactions/
├── transactions.routes.ts
├── transactions.controller.ts
├── transactions.service.ts
├── transactions.repository.ts
├── transactions.schemas.ts
└── transactions.types.ts
```

## Naming Conventions

- Use plural folder names for resource modules: `accounts`, `transactions`, `budgets`.
- Use `*.routes.ts` for Express routers.
- Use `*.controller.ts` for HTTP-layer request handling.
- Use `*.service.ts` for business rules.
- Use `*.repository.ts` for database access.
- Use `*.schemas.ts` for Zod validation schemas.
- Use `*.types.ts` for shared TypeScript types.
- Keep tests in `tests/` until the project needs colocated feature tests.

## Current Review Commands

```bash
npm test
npm run preview
```
