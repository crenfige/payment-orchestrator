import { describe, it, expect } from 'vitest';
import { paymentReducer, initialPaymentState } from './paymentStateMachine';
import { generateIdempotencyKey } from '../../../shared/lib/idempotency';

describe('Payment State Machine & Idempotency Rules', () => {
  it('debe iniciar en estado DRAFT', () => {
    expect(initialPaymentState.status).toBe('DRAFT');
    expect(initialPaymentState.fraudScore).toBeNull();
    expect(initialPaymentState.error).toBeNull();
  });

  it('debe transicionar de DRAFT a FRAUD_CHECK_PENDING al enviar el pago', () => {
    const nextState = paymentReducer(initialPaymentState, {
      type: 'SUBMIT_PAYMENT',
      payload: {
        source: 'ACC-01',
        target: 'ACC-02',
        money: { amount: 500, currency: 'USD' },
        idempotencyKey: generateIdempotencyKey(),
      },
    });

    expect(nextState.status).toBe('FRAUD_CHECK_PENDING');
    expect(nextState.error).toBeNull();
  });

  it('debe bloquear la transacción si el motor de fraude emite FRAUD_FAILED', () => {
    const pendingState = { ...initialPaymentState, status: 'FRAUD_CHECK_PENDING' as const };
    const failureState = paymentReducer(pendingState, {
      type: 'FRAUD_FAILED',
      reason: 'HIGH_RISK_SCORE',
    });

    expect(failureState.status).toBe('FRAUD_REJECTED');
    expect(failureState.error).toBe('HIGH_RISK_SCORE');
  });

  it('debe transicionar a SETTLED tras una liquidación exitosa', () => {
    const authorizedState = { ...initialPaymentState, status: 'AUTHORIZED' as const };
    const settledState = paymentReducer(authorizedState, {
      type: 'SETTLEMENT_SUCCESS',
    });

    expect(settledState.status).toBe('SETTLED');
    expect(settledState.error).toBeNull();
  });

  it('no debe permitir transiciones ilegales fuera de orden', () => {
    // Intentar liquidar directamente desde DRAFT debe mantener el estado intacto
    const invalidTransition = paymentReducer(initialPaymentState, {
      type: 'SETTLEMENT_SUCCESS',
    });

    expect(invalidTransition.status).toBe('DRAFT');
  });

  it('debe generar UUIDs v4 válidos para Idempotency Keys', () => {
    const key1 = generateIdempotencyKey();
    const key2 = generateIdempotencyKey();

    expect(key1).not.toBe(key2);
    expect(key1).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i);
  });
});