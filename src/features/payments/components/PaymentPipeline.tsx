import React from 'react';
import type { PaymentStatus } from '../model/types';
import { CheckCircle2, XCircle, Clock, ShieldAlert, ShieldCheck, ArrowRight } from 'lucide-react';

interface Props {
  status: PaymentStatus;
  fraudScore: number | null;
  error: string | null;
  idempotencyKey: string;
}

export const PaymentPipeline: React.FC<Props> = ({ status, fraudScore, error, idempotencyKey }) => {
  const steps = [
    { key: 'DRAFT', label: '1. Validación Formulario' },
    { key: 'FRAUD_CHECK_PENDING', label: '2. Análisis de Riesgo & Fraude' },
    { key: 'AUTHORIZED', label: '3. Autorización de Fondos' },
    { key: 'SETTLED', label: '4. Liquidación Core (Settlement)' },
  ];

  const getStepStatus = (stepKey: string) => {
    if (status === 'FAILED' || status === 'FRAUD_REJECTED') {
      if (stepKey === 'FRAUD_CHECK_PENDING' && status === 'FRAUD_REJECTED') return 'error';
      if (stepKey === 'AUTHORIZED' && status === 'FAILED') return 'error';
    }

    const order = ['DRAFT', 'FRAUD_CHECK_PENDING', 'AUTHORIZED', 'SETTLED'];
    const currentIndex = order.indexOf(status);
    const stepIndex = order.indexOf(stepKey);

    if (stepIndex < currentIndex || status === 'SETTLED') return 'completed';
    if (stepIndex === currentIndex) return 'current';
    return 'pending';
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 text-slate-100 shadow-xl">
      <div className="flex items-center justify-between pb-4 mb-6 border-b border-slate-800">
        <div>
          <h3 className="text-sm font-semibold tracking-wider text-slate-400 uppercase">
            Pipeline Transaccional Distribuido
          </h3>
          <p className="text-xs text-slate-500 font-mono mt-1">
            Idempotency-Key: {idempotencyKey || 'Esperando inicio de transacción...'}
          </p>
        </div>
        <span className={`px-3 py-1 text-xs font-bold rounded-full font-mono ${
          status === 'SETTLED' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' :
          status === 'FRAUD_REJECTED' || status === 'FAILED' ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30' :
          status === 'DRAFT' ? 'bg-slate-800 text-slate-400' :
          'bg-amber-500/20 text-amber-400 border border-amber-500/30 animate-pulse'
        }`}>
          STATUS: {status}
        </span>
      </div>

      {/* Grid de etapas */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {steps.map((step) => {
          const stepStatus = getStepStatus(step.key);

          return (
            <div
              key={step.key}
              className={`p-4 rounded-lg border transition-all ${
                stepStatus === 'completed' ? 'bg-emerald-950/20 border-emerald-500/40 text-emerald-300' :
                stepStatus === 'current' ? 'bg-blue-950/30 border-blue-500 text-blue-200 ring-1 ring-blue-500' :
                stepStatus === 'error' ? 'bg-rose-950/30 border-rose-500 text-rose-300' :
                'bg-slate-800/40 border-slate-800 text-slate-500'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold">{step.label}</span>
                {stepStatus === 'completed' && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
                {stepStatus === 'current' && <Clock className="w-4 h-4 text-blue-400 animate-spin" />}
                {stepStatus === 'error' && <XCircle className="w-4 h-4 text-rose-400" />}
              </div>
              <p className="text-[11px] opacity-75">
                {stepStatus === 'completed' ? 'Ejecutado con éxito' :
                 stepStatus === 'current' ? 'En proceso...' :
                 stepStatus === 'error' ? 'Falló en esta etapa' : 'En espera'}
              </p>
            </div>
          );
        })}
      </div>

      {/* Feedback contextual de score de fraude o errores */}
      {fraudScore !== null && (
        <div className="mt-4 p-3 bg-slate-800/60 rounded-lg flex items-center gap-3 text-xs border border-slate-700">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>Evaluación de Fraude: <strong>Score de Riesgo {fraudScore}/100</strong> (Aprobado por debajo del umbral de corte 50)</span>
        </div>
      )}

      {error && (
        <div className="mt-4 p-4 bg-rose-950/40 rounded-lg flex items-start gap-3 text-xs text-rose-300 border border-rose-800">
          <ShieldAlert className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
          <div>
            <strong className="block font-semibold">Detalle de la Excepción / Rechazo:</strong>
            <p className="mt-0.5 font-mono">{error}</p>
          </div>
        </div>
      )}
    </div>
  );
};