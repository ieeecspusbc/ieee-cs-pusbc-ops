import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error?.message || 'Unexpected application error' };
  }

  componentDidCatch(error: Error) {
    console.error('IEEE CS PUSBC Ops Hub error:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-4 bg-[#f8f9fb]">
          <div className="cs-card cs-card-accent max-w-md w-full p-7 text-center space-y-4">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-amber-50 text-[#e67e22] flex items-center justify-center">
              <AlertTriangle className="w-7 h-7" />
            </div>
            <h1 className="text-lg font-extrabold text-[#2c3e50]">Something went wrong</h1>
            <p className="text-xs text-slate-600">{this.state.message}</p>
            <button
              onClick={() => window.location.reload()}
              className="btn-cs-primary px-5 py-2.5 rounded-xl text-xs inline-flex items-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" /> Reload Ops Hub
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
