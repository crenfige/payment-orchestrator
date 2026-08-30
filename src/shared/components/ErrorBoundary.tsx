import React, { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertOctagon, RotateCcw } from 'lucide-react';

interface Props {
  children: ReactNode;
  fallbackTitle?: string;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error inside ErrorBoundary:', error, errorInfo);
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: null });
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="p-6 bg-rose-950/20 border border-rose-800/50 rounded-xl text-slate-200">
          <div className="flex items-center gap-3 text-rose-400 mb-2">
            <AlertOctagon className="w-6 h-6" />
            <h3 className="font-bold text-base">
              {this.props.fallbackTitle || 'Error en el módulo transaccional'}
            </h3>
          </div>
          <p className="text-xs text-rose-300/80 mb-4 font-mono">
            {this.state.error?.message || 'Ocurrió un error inesperado al renderizar el componente.'}
          </p>
          <button
            onClick={this.handleReset}
            className="flex items-center gap-2 px-3 py-1.5 bg-rose-900/40 hover:bg-rose-900/60 border border-rose-700 text-rose-200 rounded text-xs transition"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reintentar módulo
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}