import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'An unexpected rendering error occurred.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FAF7F2] text-[#0B192C] flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-2xl bg-white border border-[#EAE2D3] p-6 space-y-4 text-center shadow-sm">
            <h1 className="font-display text-xl font-semibold">
              CampusVerse recovered from an error
            </h1>
            <p className="text-xs text-[#2B303A]/80 leading-relaxed">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#0B192C] text-[#FAF7F2] text-sm font-semibold hover:bg-[#183A6D] transition-colors"
            >
              Reload Application
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
