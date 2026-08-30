import type { PaymentTransaction, Money } from '../model/types';

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// Registro en memoria para comprobar idempotencia
const processedIdempotencyKeys = new Set<string>();

export interface OrchestrationRequest {
  idempotencyKey: string;
  sourceAccountId: string;
  targetAccountId: string;
  money: Money;
}

export interface FraudEvaluationResult {
  score: number; // 0 (muy seguro) a 100 (fraude crítico)
  decision: 'APPROVED' | 'REJECTED' | 'MANUAL_REVIEW';
  reasons: string[];
}

/**
 * 1. Microservicio de Detección de Fraude
 */
export async function evaluateFraudRisk(amount: number): Promise<FraudEvaluationResult> {
  await delay(900);

  if (amount > 50000) {
    return {
      score: 92,
      decision: 'REJECTED',
      reasons: ['HIGH_VELOCITY_RISK', 'TRANSACTION_LIMIT_EXCEEDED'],
    };
  }

  const score = Math.floor(Math.random() * 25);
  return {
    score,
    decision: 'APPROVED',
    reasons: [],
  };
}

/**
 * 2. Microservicio Core de Pagos / Liquidación (Ledger & Settlement)
 */
export async function executeSettlement(
  request: OrchestrationRequest
): Promise<PaymentTransaction> {
  await delay(1200);

  if (processedIdempotencyKeys.has(request.idempotencyKey)) {
    return {
      id: `tx-idemp-${Date.now()}`,
      idempotencyKey: request.idempotencyKey,
      sourceAccountId: request.sourceAccountId,
      targetAccountId: request.targetAccountId,
      money: request.money,
      status: 'SETTLED',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  }

  if (request.targetAccountId === 'ERR_FAIL_ACCOUNT') {
    throw new Error('LEDGER_INSUFFICIENT_FUNDS_OR_ACCOUNT_FROZEN');
  }

  processedIdempotencyKeys.add(request.idempotencyKey);

  return {
    id: `tx-${Date.now()}`,
    idempotencyKey: request.idempotencyKey,
    sourceAccountId: request.sourceAccountId,
    targetAccountId: request.targetAccountId,
    money: request.money,
    status: 'SETTLED',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}