import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const schema = readFileSync(new URL('../prisma/schema.prisma', import.meta.url), 'utf8');

const modelBlock = (name) => {
  const match = schema.match(new RegExp(`model ${name} \\{([\\s\\S]*?)\\n\\}`));
  assert.ok(match, `model ${name} should exist`);
  return match[1];
};

describe('SpendWise Prisma schema', () => {
  it('uses PostgreSQL and Prisma Client', () => {
    assert.match(schema, /provider = "postgresql"/);
    assert.match(schema, /provider = "prisma-client-js"/);
    assert.match(schema, /url\s+= env\("DATABASE_URL"\)/);
  });

  it('defines the core enums required by the database design', () => {
    for (const enumName of [
      'AuthProvider',
      'AccountType',
      'TransactionType',
      'RecurringFrequency',
      'NotificationType',
      'ExportFormat',
      'ExportStatus'
    ]) {
      assert.match(schema, new RegExp(`enum ${enumName} \\{`));
    }

    for (const type of ['INCOME', 'EXPENSE', 'TRANSFER', 'REFUND', 'ADJUSTMENT']) {
      assert.match(schema, new RegExp(`\\b${type}\\b`));
    }
  });

  it('defines all MVP and analytics-ready models', () => {
    for (const model of [
      'User',
      'AuthAccount',
      'UserSession',
      'UserPreference',
      'Account',
      'Category',
      'Transaction',
      'Budget',
      'BudgetCategory',
      'RecurringRule',
      'RecurringOccurrence',
      'Notification',
      'MonthlyReport',
      'ExportJob',
      'AiInsight'
    ]) {
      modelBlock(model);
    }
  });

  it('scopes financial data by user and maps tables to snake_case names', () => {
    for (const model of ['Account', 'Category', 'Transaction', 'Budget', 'RecurringRule', 'Notification']) {
      const block = modelBlock(model);
      assert.match(block, /userId\s+String\??\s+@db\.Uuid/, `${model} should include userId`);
      assert.match(block, /@@map\("[a-z_]+"\)/, `${model} should map to a snake_case table`);
    }
  });

  it('adds indexes for dashboard, history, category, account, type, budget, and recurrence queries', () => {
    const transaction = modelBlock('Transaction');
    assert.match(transaction, /@@index\(\[userId, occurredAt\(sort: Desc\)\]\)/);
    assert.match(transaction, /@@index\(\[userId, categoryId, occurredAt\(sort: Desc\)\]\)/);
    assert.match(transaction, /@@index\(\[userId, accountId, occurredAt\(sort: Desc\)\]\)/);
    assert.match(transaction, /@@index\(\[userId, type, occurredAt\(sort: Desc\)\]\)/);

    assert.match(modelBlock('Budget'), /@@index\(\[userId, periodStart, periodEnd\]\)/);
    assert.match(modelBlock('RecurringRule'), /@@index\(\[nextRunDate\]\)/);
    assert.match(modelBlock('Notification'), /@@index\(\[userId, createdAt\(sort: Desc\)\]\)/);
  });
});
