export type PaymentStatus =
  | 'DRAFT'
  | 'FRAUD_CHECK_PENDING'
  | 'FRAUD_REJECTED'
  | 'AUTHORIZED'
  | 'SETTLING'
  | 'SETTLED'
  | 'FAILED';

export interface Money {
  amount: number;
  currency: 'USD' | 'EUR' | 'ARS' | 'BRL';
}

export interface PaymentTransaction {
  id: string;
  idempotencyKey: string;
  sourceAccountId: string;
  targetAccountId: string;
  money: Money;
  status: PaymentStatus;
  fraudScore?: number;
  failureReason?: string;
  createdAt: string;
  updatedAt: string;
}

export type PaymentEvent =
  | { type: 'SUBMIT_PAYMENT'; payload: { source: string; target: string; money: Money; idempotencyKey: string } }
  | { type: 'FRAUD_PASSED'; score: number }
  | { type: 'FRAUD_FAILED'; reason: string }
  | { type: 'AUTH_SUCCESS' }
  | { type: 'SETTLEMENT_SUCCESS' }
  | { type: 'TRANSACTION_FAILED'; reason: string }
  | { type: 'RESET' };