import { useReducer, useState, useCallback } from 'react';
import { paymentReducer, initialPaymentState } from '../model/paymentStateMachine';
import { evaluateFraudRisk, executeSettlement } from '../api/mockMicroservices';
import { generateIdempotencyKey } from '../../../shared/lib/idempotency';
import type { PaymentFormData } from '../schemas/paymentSchema';
import type { PaymentTransaction } from '../model/types';

export function usePaymentOrchestrator() {
  const [state, dispatch] = useReducer(paymentReducer, initialPaymentState);
  const [currentTx, setCurrentTx] = useState<PaymentTransaction | null>(null);
  const [currentIdempotencyKey, setCurrentIdempotencyKey] = useState<string>('');

  const processPayment = useCallback(async (formData: PaymentFormData) => {
    const idempKey = generateIdempotencyKey();
    setCurrentIdempotencyKey(idempKey);

    dispatch({
      type: 'SUBMIT_PAYMENT',
      payload: {
        source: formData.sourceAccountId,
        target: formData.targetAccountId,
        money: { amount: formData.amount, currency: formData.currency },
        idempotencyKey: idempKey,
      },
    });

    try {
      const fraudResult = await evaluateFraudRisk(formData.amount);

      if (fraudResult.decision === 'REJECTED') {
        dispatch({
          type: 'FRAUD_FAILED',
          reason: `Bloqueado por motor de riesgo (Score: ${fraudResult.score}/100 - Motivo: ${fraudResult.reasons.join(', ')})`,
        });
        return;
      }

      dispatch({ type: 'FRAUD_PASSED', score: fraudResult.score });

      const transaction = await executeSettlement({
        idempotencyKey: idempKey,
        sourceAccountId: formData.sourceAccountId,
        targetAccountId: formData.targetAccountId,
        money: { amount: formData.amount, currency: formData.currency },
      });

      setCurrentTx(transaction);
      dispatch({ type: 'SETTLEMENT_SUCCESS' });
    } catch (err: any) {
      dispatch({
        type: 'TRANSACTION_FAILED',
        reason: err.message || 'Error inesperado durante la liquidación bancaria.',
      });
    }
  }, []);

  const reset = useCallback(() => {
    dispatch({ type: 'RESET' });
    setCurrentTx(null);
    setCurrentIdempotencyKey('');
  }, []);

  return {
    state,
    currentTx,
    currentIdempotencyKey,
    processPayment,
    reset,
    isProcessing: state.status === 'FRAUD_CHECK_PENDING' || state.status === 'AUTHORIZED' || state.status === 'SETTLING',
  };
}