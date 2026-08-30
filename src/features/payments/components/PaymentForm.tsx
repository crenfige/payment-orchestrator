import React, { useState } from 'react';
import type { PaymentFormData } from '../schemas/paymentSchema';
import { paymentFormSchema } from '../schemas/paymentSchema';
import { Send, AlertTriangle, ShieldX } from 'lucide-react';

interface Props {
  onSubmit: (data: PaymentFormData) => void;
  isProcessing: boolean;
  onReset: () => void;
  canReset: boolean;
}

export const PaymentForm: React.FC<Props> = ({ onSubmit, isProcessing, onReset, canReset }) => {
  const [formData, setFormData] = useState<PaymentFormData>({
    sourceAccountId: 'ACC-AR-0012948',
    targetAccountId: 'ACC-US-9938102',
    amount: 1500,
    currency: 'USD',
    description: 'Transferencia por servicios de consultoría',
  });

  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  const handleChange = (field: keyof PaymentFormData, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (validationErrors[field]) {
      setValidationErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const result = paymentFormSchema.safeParse(formData);

    if (!result.success) {
      const errors: Record<string, string> = {};
      result.error.issues.forEach((issue) => {
        if (issue.path[0]) {
          errors[issue.path[0].toString()] = issue.message;
        }
      });
      setValidationErrors(errors);
      return;
    }

    setValidationErrors({});
    onSubmit(result.data);
  };

  const loadScenario = (scenario: 'success' | 'fraud' | 'ledger_error') => {
    if (scenario === 'success') {
      setFormData({
        sourceAccountId: 'ACC-AR-0012948',
        targetAccountId: 'ACC-US-9938102',
        amount: 2500,
        currency: 'USD',
        description: 'Pago estándar autorizado',
      });
    } else if (scenario === 'fraud') {
      setFormData({
        sourceAccountId: 'ACC-AR-0012948',
        targetAccountId: 'ACC-US-UNKNOWN',
        amount: 75000,
        currency: 'USD',
        description: 'Monto inusualmente alto para probar rechazo',
      });
    } else if (scenario === 'ledger_error') {
      setFormData({
        sourceAccountId: 'ACC-AR-0012948',
        targetAccountId: 'ERR_FAIL_ACCOUNT',
        amount: 800,
        currency: 'USD',
        description: 'Cuenta con fondos congelados',
      });
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 text-slate-100 shadow-xl">
      <div className="flex items-center justify-between pb-4 mb-6 border-b border-slate-800">
        <h2 className="text-lg font-bold text-white">Nueva Orden de Pago</h2>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => loadScenario('success')}
            className="text-xs px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded border border-slate-700 transition"
          >
            Escenario OK
          </button>
          <button
            type="button"
            onClick={() => loadScenario('fraud')}
            className="text-xs px-2.5 py-1 bg-amber-950/40 hover:bg-amber-900/50 text-amber-300 rounded border border-amber-800 transition flex items-center gap-1"
          >
            <ShieldX className="w-3 h-3" /> Test Fraude
          </button>
          <button
            type="button"
            onClick={() => loadScenario('ledger_error')}
            className="text-xs px-2.5 py-1 bg-rose-950/40 hover:bg-rose-900/50 text-rose-300 rounded border border-rose-800 transition flex items-center gap-1"
          >
            <AlertTriangle className="w-3 h-3" /> Test Error Core
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">Cuenta Origen (Source)</label>
            <input
              type="text"
              value={formData.sourceAccountId}
              onChange={(e) => handleChange('sourceAccountId', e.target.value)}
              disabled={isProcessing}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-100 font-mono focus:outline-none focus:border-blue-500"
            />
            {validationErrors.sourceAccountId && (
              <p className="text-rose-400 text-xs mt-1">{validationErrors.sourceAccountId}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">Cuenta Destino (Target)</label>
            <input
              type="text"
              value={formData.targetAccountId}
              onChange={(e) => handleChange('targetAccountId', e.target.value)}
              disabled={isProcessing}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-100 font-mono focus:outline-none focus:border-blue-500"
            />
            {validationErrors.targetAccountId && (
              <p className="text-rose-400 text-xs mt-1">{validationErrors.targetAccountId}</p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-slate-400 mb-1">Monto (Amount)</label>
            <input
              type="number"
              value={formData.amount}
              onChange={(e) => handleChange('amount', parseFloat(e.target.value) || 0)}
              disabled={isProcessing}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-100 font-mono focus:outline-none focus:border-blue-500"
            />
            {validationErrors.amount && (
              <p className="text-rose-400 text-xs mt-1">{validationErrors.amount}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">Moneda</label>
            <select
              value={formData.currency}
              onChange={(e) => handleChange('currency', e.target.value)}
              disabled={isProcessing}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-blue-500"
            >
              <option value="USD">USD</option>
              <option value="EUR">EUR</option>
              <option value="ARS">ARS</option>
              <option value="BRL">BRL</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-400 mb-1">Concepto / Referencia</label>
          <input
            type="text"
            value={formData.description || ''}
            onChange={(e) => handleChange('description', e.target.value)}
            disabled={isProcessing}
            className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-blue-500"
          />
        </div>

        <div className="pt-2 flex items-center justify-end gap-3">
          {canReset && (
            <button
              type="button"
              onClick={onReset}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-sm transition"
            >
              Limpiar / Nuevo Pago
            </button>
          )}

          <button
            type="submit"
            disabled={isProcessing}
            className={`px-5 py-2.5 rounded-lg text-sm font-semibold flex items-center gap-2 transition shadow-lg ${
              isProcessing
                ? 'bg-blue-600/50 text-blue-200 cursor-not-allowed'
                : 'bg-blue-600 hover:bg-blue-500 text-white shadow-blue-600/20'
            }`}
          >
            <Send className="w-4 h-4" />
            {isProcessing ? 'Orquestando Transacción...' : 'Ejecutar Pago'}
          </button>
        </div>
      </form>
    </div>
  );
};