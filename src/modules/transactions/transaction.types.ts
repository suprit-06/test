export const transactionTypes = ['INCOME', 'EXPENSE', 'TRANSFER', 'REFUND', 'ADJUSTMENT'] as const;

export type TransactionType = (typeof transactionTypes)[number];
