import type { PaymentStatus, PaymentEvent } from './types';

export interface PaymentState {
  status: PaymentStatus;
  fraudScore: number | null;
  error: string | null;
}

export const initialPaymentState: PaymentState = {
  status: 'DRAFT',
  fraudScore: null,
  error: null,
};

export function paymentReducer(state: PaymentState, event: PaymentEvent): PaymentState {
  switch (state.status) {
    case 'DRAFT':
      if (event.type === 'SUBMIT_PAYMENT') {
        return { ...state, status: 'FRAUD_CHECK_PENDING', error: null };
      }
      break;

    case 'FRAUD_CHECK_PENDING':
      if (event.type === 'FRAUD_PASSED') {
        return { ...state, status: 'AUTHORIZED', fraudScore: event.score };
      }
      if (event.type === 'FRAUD_FAILED') {
        return { ...state, status: 'FRAUD_REJECTED', error: event.reason };
      }
      break;

    case 'AUTHORIZED':
      if (event.type === 'SETTLEMENT_SUCCESS') {
        return { ...state, status: 'SETTLED', error: null };
      }
      if (event.type === 'TRANSACTION_FAILED') {
        return { ...state, status: 'FAILED', error: event.reason };
      }
      break;

    case 'SETTLED':
    case 'FAILED':
    case 'FRAUD_REJECTED':
      if (event.type === 'RESET') {
        return initialPaymentState;
      }
      break;
  }

  return state;
}