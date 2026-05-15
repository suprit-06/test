# SpendWise MVP Build Process

This MVP will be built in small, testable processes. Each process should end with automated checks before moving to the next one.

## Process 1 — Project and Database Foundation

**Goal:** Create the backend project foundation and implement the optimized SpendWise database schema with Prisma.

**Deliverables:**

- Node.js/TypeScript API project configuration.
- Environment variable template for local development.
- Prisma schema based on the optimized SpendWise database design.
- Minimal Express application shell with a health endpoint.
- Automated checks that validate the schema and project foundation.

**Validation:**

- Run `npm test` to verify required project files, Prisma models, enums, indexes, and routes exist.

## Process 2 — Authentication and User Preferences

**Goal:** Add registration/login APIs, password hashing, session or JWT handling, and user preference initialization.

**Deliverables:**

- `POST /auth/register`
- `POST /auth/login`
- Protected route middleware.
- User preference defaults.
- Tests for validation, duplicate email handling, and protected route access.

## Process 3 — Accounts, Categories, and Transactions

**Goal:** Add CRUD APIs for accounts, categories, and transactions.

**Deliverables:**

- Account creation and balance initialization.
- User/system category listing.
- Transaction creation, update, soft delete, and filtering.
- Account balance updates inside database transactions.
- Tests for income, expense, transfer, and validation flows.

## Process 4 — Budgets and Recurring Rules

**Goal:** Add budget monitoring and recurring payment scheduling.

**Deliverables:**

- Monthly budget creation.
- Category-level budget allocations.
- Recurring rule CRUD.
- Due recurring rule lookup.
- Tests for budget periods, utilization calculations, and recurring dates.

## Process 5 — Analytics Dashboard APIs

**Goal:** Add backend aggregation APIs for the frontend charts.

**Deliverables:**

- `GET /analytics/summary`
- `GET /analytics/monthly-trends`
- `GET /analytics/category-distribution`
- `GET /analytics/budget-utilization`
- Tests for aggregation correctness.

## Process 6 — Frontend MVP

**Goal:** Add the Next.js frontend for authenticated personal finance tracking.

**Deliverables:**

- Login/register screens.
- Dashboard layout.
- Transaction history with filters.
- Account, budget, and category pages.
- Recharts visualizations.
- Responsive Tailwind UI.

## Process 7 — Reports, Exports, and Notifications

**Goal:** Add monthly reports, CSV/PDF export tracking, and budget notifications.

**Deliverables:**

- Export job creation.
- Monthly report snapshots.
- Budget threshold notifications.
- Tests for report and notification generation.
