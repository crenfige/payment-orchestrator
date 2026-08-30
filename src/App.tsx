import React, { useState, useEffect } from 'react';
import { usePaymentOrchestrator } from './features/payments/hooks/usePaymentOrchestrator';
import { PaymentPipeline } from './features/payments/components/PaymentPipeline';
import { PaymentForm } from './features/payments/components/PaymentForm';
import { TransactionLedger } from './features/audit/components/TransactionLedger';
import { ErrorBoundary } from './shared/components/ErrorBoundary';
import type { PaymentTransaction } from './features/payments/model/types';
import { Layers, Activity } from 'lucide-react';

export function App() {
  const { state, currentTx, currentIdempotencyKey, processPayment, reset, isProcessing } =
    usePaymentOrchestrator();

  const [ledger, setLedger] = useState<PaymentTransaction[]>([]);

  // Acumular transacciones confirmadas en el Ledger
  useEffect(() => {
    if (currentTx && state.status === 'SETTLED') {
      setLedger((prev) => {
        // Evitar duplicados por re-renders
        if (prev.some((t) => t.idempotencyKey === currentTx.idempotencyKey)) {
          return prev;
        }
        return [currentTx, ...prev];
      });
    }
  }, [currentTx, state.status]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      {/* Header Corporativo */}
      <header className="border-b border-slate-800 bg-slate-900/60 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-600/20 border border-blue-500/30 rounded-lg">
              <Layers className="w-5 h-5 text-blue-400" />
            </div>
            <div>
              <h1 className="text-base font-bold text-white tracking-wide">
                Enterprise Payment Orchestrator
              </h1>
              <p className="text-xs text-slate-400">
                Core Banking & Distributed Fraud Prevention Gateway
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 text-xs font-mono">
            <div className="flex items-center gap-1.5 text-emerald-400 bg-emerald-950/40 px-3 py-1.5 rounded-md border border-emerald-800/40">
              <Activity className="w-3.5 h-3.5" />
              <span>Microservices: ONLINE</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-6 py-8 space-y-8">
        {/* Pipeline Transaccional */}
        <ErrorBoundary fallbackTitle="Fallo en Pipeline Transaccional">
          <PaymentPipeline
            status={state.status}
            fraudScore={state.fraudScore}
            error={state.error}
            idempotencyKey={currentIdempotencyKey}
          />
        </ErrorBoundary>

        {/* Formulario de Ejecución */}
        <ErrorBoundary fallbackTitle="Fallo en Formulario de Pagos">
          <PaymentForm
            onSubmit={processPayment}
            isProcessing={isProcessing}
            onReset={reset}
            canReset={state.status !== 'DRAFT'}
          />
        </ErrorBoundary>

        {/* Libro Mayor de Auditoría */}
        <ErrorBoundary fallbackTitle="Fallo en Ledger de Auditoría">
          <TransactionLedger transactions={ledger} />
        </ErrorBoundary>
      </main>
    </div>
  );
}

export default App;