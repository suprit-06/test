# SpendWise — Optimized Database Design Prompt

## Mature Project Prompt

Design an optimized relational database architecture for **SpendWise**, a personal finance and expense analytics platform. The database must support secure multi-user financial data management, high-performance transaction tracking, monthly budgeting, recurring payments, alerting, reporting, and backend-driven analytics.

The solution should be suitable for a production-grade full-stack application using **PostgreSQL** with **Prisma ORM**, a **Node.js/Express.js** REST API, and a **Next.js** frontend. The schema should follow normalization best practices, enforce data integrity through constraints and relationships, and include indexes that support common dashboard, filtering, search, and aggregation queries.

The design must cover:

- User authentication and authorization data.
- Income, expense, transfer, and adjustment transactions.
- User-defined and system-defined financial categories.
- Monthly budget planning and budget utilization tracking.
- Recurring income and expense scheduling.
- Budget alerts, notifications, and monthly reports.
- Export history for CSV/PDF generation.
- Efficient analytics for category distribution, monthly trends, income vs. expense comparison, cash flow, and balance summaries.
- Future extensibility for AI-powered spending insights.

The final output should include a clear entity model, optimized table definitions, relationships, indexes, constraints, sample Prisma models, and recommended query optimization strategies for scalable financial analytics.

## Database Design Goals

1. **Data integrity**: Use foreign keys, unique constraints, check constraints, enums, and decimal money fields.
2. **Multi-user isolation**: Every user-owned financial record should be scoped by `user_id`.
3. **Analytics performance**: Add composite indexes for date-range, category, account, and transaction-type queries.
4. **Extensibility**: Support future modules such as AI insights, shared wallets, bank imports, and investment tracking.
5. **Auditability**: Include timestamps, soft-delete fields where useful, and export/report history.
6. **Security**: Store authentication data separately from financial records and never store plaintext passwords.

## Recommended Entity Model

### 1. Users and Authentication

| Table | Purpose |
| --- | --- |
| `users` | Stores core user profile information. |
| `auth_accounts` | Supports password, OAuth, or external authentication providers. |
| `user_sessions` | Stores refresh/session tokens if sessions are persisted server-side. |
| `user_preferences` | Stores currency, theme, locale, and notification preferences. |

### 2. Finance Core

| Table | Purpose |
| --- | --- |
| `accounts` | Represents cash, bank, wallet, credit card, or savings accounts. |
| `categories` | Stores user-defined and system-defined income/expense categories. |
| `transactions` | Stores income, expenses, transfers, refunds, and adjustments. |
| `transaction_attachments` | Stores optional receipt or document metadata. |
| `transaction_tags` | Connects transactions with tags for flexible filtering. |
| `tags` | Stores reusable labels such as travel, tax, business, or emergency. |

### 3. Budgets and Recurring Payments

| Table | Purpose |
| --- | --- |
| `budgets` | Stores monthly or custom-period budgets. |
| `budget_categories` | Allocates budget amounts per category. |
| `recurring_rules` | Defines recurring income, bills, subscriptions, and transfers. |
| `recurring_occurrences` | Tracks generated or skipped recurring instances. |

### 4. Insights, Alerts, and Reports

| Table | Purpose |
| --- | --- |
| `notifications` | Stores budget alerts, bill reminders, and system messages. |
| `monthly_reports` | Stores generated monthly financial report metadata and snapshots. |
| `export_jobs` | Tracks CSV/PDF export requests and generated files. |
| `ai_insights` | Stores future AI-generated observations and recommendations. |

## Optimized PostgreSQL Schema

```sql
CREATE TYPE transaction_type AS ENUM ('INCOME', 'EXPENSE', 'TRANSFER', 'REFUND', 'ADJUSTMENT');
CREATE TYPE account_type AS ENUM ('CASH', 'BANK', 'CREDIT_CARD', 'SAVINGS', 'INVESTMENT', 'OTHER');
CREATE TYPE recurring_frequency AS ENUM ('DAILY', 'WEEKLY', 'MONTHLY', 'QUARTERLY', 'YEARLY');
CREATE TYPE notification_type AS ENUM ('BUDGET_ALERT', 'BILL_REMINDER', 'REPORT_READY', 'SYSTEM');

CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    full_name VARCHAR(120) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    email_verified_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ
);

CREATE TABLE auth_accounts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    provider VARCHAR(50) NOT NULL,
    provider_user_id VARCHAR(255),
    password_hash TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (provider, provider_user_id),
    CONSTRAINT auth_password_or_provider CHECK (
        password_hash IS NOT NULL OR provider_user_id IS NOT NULL
    )
);

CREATE TABLE user_preferences (
    user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    default_currency CHAR(3) NOT NULL DEFAULT 'USD',
    theme VARCHAR(20) NOT NULL DEFAULT 'system',
    locale VARCHAR(20) NOT NULL DEFAULT 'en-US',
    budget_alerts_enabled BOOLEAN NOT NULL DEFAULT true,
    recurring_reminders_enabled BOOLEAN NOT NULL DEFAULT true,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE accounts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(120) NOT NULL,
    type account_type NOT NULL,
    currency CHAR(3) NOT NULL DEFAULT 'USD',
    opening_balance NUMERIC(14,2) NOT NULL DEFAULT 0,
    current_balance NUMERIC(14,2) NOT NULL DEFAULT 0,
    is_archived BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (user_id, name)
);

CREATE TABLE categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    type transaction_type NOT NULL,
    icon VARCHAR(80),
    color VARCHAR(20),
    parent_category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
    is_system BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (user_id, name, type)
);

CREATE TABLE transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    account_id UUID NOT NULL REFERENCES accounts(id) ON DELETE RESTRICT,
    destination_account_id UUID REFERENCES accounts(id) ON DELETE RESTRICT,
    category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
    type transaction_type NOT NULL,
    amount NUMERIC(14,2) NOT NULL CHECK (amount > 0),
    currency CHAR(3) NOT NULL DEFAULT 'USD',
    exchange_rate NUMERIC(14,6) NOT NULL DEFAULT 1,
    occurred_at TIMESTAMPTZ NOT NULL,
    description VARCHAR(255),
    merchant VARCHAR(120),
    notes TEXT,
    is_recurring BOOLEAN NOT NULL DEFAULT false,
    recurring_rule_id UUID,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ,
    CONSTRAINT transfer_destination_required CHECK (
        type <> 'TRANSFER' OR destination_account_id IS NOT NULL
    )
);

CREATE TABLE budgets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(120) NOT NULL,
    period_start DATE NOT NULL,
    period_end DATE NOT NULL,
    total_limit NUMERIC(14,2) NOT NULL CHECK (total_limit >= 0),
    currency CHAR(3) NOT NULL DEFAULT 'USD',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (user_id, name, period_start),
    CHECK (period_end >= period_start)
);

CREATE TABLE budget_categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    budget_id UUID NOT NULL REFERENCES budgets(id) ON DELETE CASCADE,
    category_id UUID NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
    limit_amount NUMERIC(14,2) NOT NULL CHECK (limit_amount >= 0),
    alert_threshold_percent NUMERIC(5,2) NOT NULL DEFAULT 80 CHECK (
        alert_threshold_percent >= 0 AND alert_threshold_percent <= 100
    ),
    UNIQUE (budget_id, category_id)
);

CREATE TABLE recurring_rules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    account_id UUID NOT NULL REFERENCES accounts(id) ON DELETE RESTRICT,
    category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
    type transaction_type NOT NULL,
    amount NUMERIC(14,2) NOT NULL CHECK (amount > 0),
    frequency recurring_frequency NOT NULL,
    interval_count INTEGER NOT NULL DEFAULT 1 CHECK (interval_count > 0),
    start_date DATE NOT NULL,
    end_date DATE,
    next_run_date DATE NOT NULL,
    description VARCHAR(255),
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CHECK (end_date IS NULL OR end_date >= start_date)
);

ALTER TABLE transactions
ADD CONSTRAINT transactions_recurring_rule_fk
FOREIGN KEY (recurring_rule_id) REFERENCES recurring_rules(id) ON DELETE SET NULL;

CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    type notification_type NOT NULL,
    title VARCHAR(160) NOT NULL,
    message TEXT NOT NULL,
    read_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
```

## Recommended Indexes

```sql
-- Dashboard summaries and transaction history
CREATE INDEX idx_transactions_user_date
ON transactions (user_id, occurred_at DESC)
WHERE deleted_at IS NULL;

-- Category analytics by date range
CREATE INDEX idx_transactions_user_category_date
ON transactions (user_id, category_id, occurred_at DESC)
WHERE deleted_at IS NULL;

-- Account balance and account-level history
CREATE INDEX idx_transactions_user_account_date
ON transactions (user_id, account_id, occurred_at DESC)
WHERE deleted_at IS NULL;

-- Income vs expense trend queries
CREATE INDEX idx_transactions_user_type_date
ON transactions (user_id, type, occurred_at DESC)
WHERE deleted_at IS NULL;

-- Case-insensitive merchant/description search
CREATE INDEX idx_transactions_search
ON transactions USING gin (
    to_tsvector('english', coalesce(description, '') || ' ' || coalesce(merchant, ''))
);

-- Active recurring jobs
CREATE INDEX idx_recurring_rules_due
ON recurring_rules (next_run_date)
WHERE is_active = true;

-- Budget lookup for active period
CREATE INDEX idx_budgets_user_period
ON budgets (user_id, period_start, period_end);

-- Unread notifications
CREATE INDEX idx_notifications_unread
ON notifications (user_id, created_at DESC)
WHERE read_at IS NULL;
```

## Prisma Model Example

```prisma
enum TransactionType {
  INCOME
  EXPENSE
  TRANSFER
  REFUND
  ADJUSTMENT
}

enum AccountType {
  CASH
  BANK
  CREDIT_CARD
  SAVINGS
  INVESTMENT
  OTHER
}

model User {
  id          String        @id @default(uuid()) @db.Uuid
  fullName    String        @db.VarChar(120)
  email       String        @unique @db.VarChar(255)
  createdAt   DateTime      @default(now())
  updatedAt   DateTime      @updatedAt
  deletedAt   DateTime?
  accounts    Account[]
  categories  Category[]
  transactions Transaction[]
  budgets     Budget[]

  @@map("users")
}

model Account {
  id             String        @id @default(uuid()) @db.Uuid
  userId         String        @db.Uuid
  name           String        @db.VarChar(120)
  type           AccountType
  currency       String        @default("USD") @db.Char(3)
  openingBalance Decimal       @default(0) @db.Decimal(14, 2)
  currentBalance Decimal       @default(0) @db.Decimal(14, 2)
  isArchived     Boolean       @default(false)
  createdAt      DateTime      @default(now())
  updatedAt      DateTime      @updatedAt
  user           User          @relation(fields: [userId], references: [id], onDelete: Cascade)
  transactions   Transaction[]

  @@unique([userId, name])
  @@map("accounts")
}

model Category {
  id           String            @id @default(uuid()) @db.Uuid
  userId       String?           @db.Uuid
  name         String            @db.VarChar(100)
  type         TransactionType
  icon         String?           @db.VarChar(80)
  color        String?           @db.VarChar(20)
  isSystem     Boolean           @default(false)
  createdAt    DateTime          @default(now())
  user         User?             @relation(fields: [userId], references: [id], onDelete: Cascade)
  transactions Transaction[]

  @@unique([userId, name, type])
  @@map("categories")
}

model Budget {
  id          String   @id @default(uuid()) @db.Uuid
  userId      String   @db.Uuid
  name        String   @db.VarChar(120)
  periodStart DateTime @db.Date
  periodEnd   DateTime @db.Date
  totalLimit  Decimal  @db.Decimal(14, 2)
  currency    String   @default("USD") @db.Char(3)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
  user        User     @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@unique([userId, name, periodStart])
  @@map("budgets")
}

model Transaction {
  id          String          @id @default(uuid()) @db.Uuid
  userId      String          @db.Uuid
  accountId   String          @db.Uuid
  categoryId  String?         @db.Uuid
  type        TransactionType
  amount      Decimal         @db.Decimal(14, 2)
  currency    String          @default("USD") @db.Char(3)
  exchangeRate Decimal        @default(1) @db.Decimal(14, 6)
  occurredAt  DateTime
  description String?         @db.VarChar(255)
  merchant    String?         @db.VarChar(120)
  notes       String?
  isRecurring Boolean         @default(false)
  createdAt   DateTime        @default(now())
  updatedAt   DateTime        @updatedAt
  deletedAt   DateTime?
  user        User            @relation(fields: [userId], references: [id], onDelete: Cascade)
  account     Account         @relation(fields: [accountId], references: [id], onDelete: Restrict)
  category    Category?       @relation(fields: [categoryId], references: [id], onDelete: SetNull)

  @@index([userId, occurredAt])
  @@index([userId, categoryId, occurredAt])
  @@index([userId, type, occurredAt])
  @@map("transactions")
}
```

## Analytics Query Patterns

### Monthly income vs. expense

```sql
SELECT
    date_trunc('month', occurred_at) AS month,
    type,
    SUM(amount * exchange_rate) AS total_amount
FROM transactions
WHERE user_id = $1
  AND deleted_at IS NULL
  AND occurred_at >= $2
  AND occurred_at < $3
  AND type IN ('INCOME', 'EXPENSE')
GROUP BY month, type
ORDER BY month;
```

### Category-wise expense distribution

```sql
SELECT
    c.name AS category_name,
    SUM(t.amount * t.exchange_rate) AS total_spent
FROM transactions t
LEFT JOIN categories c ON c.id = t.category_id
WHERE t.user_id = $1
  AND t.deleted_at IS NULL
  AND t.type = 'EXPENSE'
  AND t.occurred_at >= $2
  AND t.occurred_at < $3
GROUP BY c.name
ORDER BY total_spent DESC;
```

### Budget utilization

```sql
SELECT
    bc.category_id,
    c.name AS category_name,
    bc.limit_amount,
    COALESCE(SUM(t.amount * t.exchange_rate), 0) AS spent_amount,
    ROUND((COALESCE(SUM(t.amount * t.exchange_rate), 0) / NULLIF(bc.limit_amount, 0)) * 100, 2) AS utilization_percent
FROM budget_categories bc
JOIN budgets b ON b.id = bc.budget_id
JOIN categories c ON c.id = bc.category_id
LEFT JOIN transactions t
    ON t.category_id = bc.category_id
   AND t.user_id = b.user_id
   AND t.type = 'EXPENSE'
   AND t.deleted_at IS NULL
   AND t.occurred_at::date BETWEEN b.period_start AND b.period_end
WHERE b.user_id = $1
  AND b.id = $2
GROUP BY bc.category_id, c.name, bc.limit_amount;
```

## Optimization Recommendations

- Use `NUMERIC(14,2)` for money values to avoid floating-point rounding errors.
- Use soft deletes for transactions so historical reports remain reproducible.
- Scope every financial query by `user_id` to maintain data isolation and index efficiency.
- Use partial indexes that exclude deleted transactions for faster dashboard reads.
- Cache expensive dashboard summaries in Redis or a materialized view if user volume grows.
- For monthly analytics, consider a materialized view refreshed on a schedule or after transaction mutations.
- Keep `current_balance` on `accounts` as a denormalized value updated inside database transactions.
- Use cursor-based pagination for transaction history instead of offset pagination for large datasets.
- Partition `transactions` by month or year only when the table becomes very large.

## Suggested API Modules Backed by This Design

| Module | Example Endpoints |
| --- | --- |
| Auth | `POST /auth/register`, `POST /auth/login`, `POST /auth/refresh` |
| Accounts | `GET /accounts`, `POST /accounts`, `PATCH /accounts/:id` |
| Transactions | `GET /transactions`, `POST /transactions`, `PATCH /transactions/:id` |
| Categories | `GET /categories`, `POST /categories` |
| Budgets | `GET /budgets`, `POST /budgets`, `GET /budgets/:id/utilization` |
| Recurring | `GET /recurring-rules`, `POST /recurring-rules` |
| Analytics | `GET /analytics/summary`, `GET /analytics/trends`, `GET /analytics/categories` |
| Reports | `POST /reports/monthly`, `POST /exports` |

## Final Deliverable Summary

This design provides a normalized, scalable, and analytics-friendly PostgreSQL foundation for SpendWise. It separates authentication, financial operations, budgeting, recurrence, notifications, and reporting into focused modules while preserving efficient query paths for real-time dashboards and long-term reporting.
