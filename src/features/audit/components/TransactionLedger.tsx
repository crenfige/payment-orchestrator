import React from 'react';
import type { PaymentTransaction } from '../../payments/model/types';
import { History, CheckCircle, ShieldAlert, Key, Clock } from 'lucide-react';

interface Props {
  transactions: PaymentTransaction[];
}

export const TransactionLedger: React.FC<Props> = ({ transactions }) => {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 text-slate-100 shadow-xl">
      <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <History className="w-5 h-5 text-blue-400" />
          <h2 className="text-lg font-bold text-white">Libro Mayor de Auditoría (Audit Ledger)</h2>
        </div>
        <span className="text-xs text-slate-400 font-mono">
          Total Procesadas: {transactions.length}
        </span>
      </div>

      {transactions.length === 0 ? (
        <div className="text-center py-10 text-slate-500 text-sm">
          <Clock className="w-8 h-8 mx-auto mb-2 opacity-50" />
          No hay transacciones registradas en la sesión actual.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-slate-950/60 text-slate-400 border-b border-slate-800">
              <tr>
                <th className="py-3 px-4">TX ID</th>
                <th className="py-3 px-4">Idempotency Key</th>
                <th className="py-3 px-4">Ruta (Origen &rarr; Destino)</th>
                <th className="py-3 px-4">Monto</th>
                <th className="py-3 px-4">Estado</th>
                <th className="py-3 px-4">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300">
              {transactions.map((tx) => (
                <tr key={tx.id} className="hover:bg-slate-800/30 transition">
                  <td className="py-3 px-4 font-bold text-blue-300">{tx.id}</td>
                  <td className="py-3 px-4 text-slate-400 flex items-center gap-1">
                    <Key className="w-3 h-3 text-slate-500 shrink-0" />
                    <span className="truncate max-w-[140px]" title={tx.idempotencyKey}>
                      {tx.idempotencyKey}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    {tx.sourceAccountId} &rarr; {tx.targetAccountId}
                  </td>
                  <td className="py-3 px-4 font-bold text-white">
                    {tx.money.amount.toLocaleString('es-AR', {
                      style: 'currency',
                      currency: tx.money.currency,
                    })}
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold ${
                        tx.status === 'SETTLED'
                          ? 'bg-emerald-950/60 text-emerald-400 border border-emerald-800/50'
                          : 'bg-rose-950/60 text-rose-400 border border-rose-800/50'
                      }`}
                    >
                      {tx.status === 'SETTLED' ? (
                        <CheckCircle className="w-3 h-3" />
                      ) : (
                        <ShieldAlert className="w-3 h-3" />
                      )}
                      {tx.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-slate-500">
                    {new Date(tx.createdAt).toLocaleTimeString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};