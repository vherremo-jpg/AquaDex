import React from 'react';

interface Props {
  children: React.ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error | null;
}

export class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(_: Error) {
    // Puedes añadir reportes a Sentry u otro servicio aquí
    // console.error('ErrorBoundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="p-6 max-w-3xl mx-auto">
          <h2 className="text-xl font-bold text-red-600">Se ha producido un error</h2>
          <p className="mt-2 text-sm text-slate-600">Estamos trabajando para solucionarlo. Intenta recargar la página.</p>
          <pre className="mt-4 text-xs text-slate-500">{String(this.state.error)}</pre>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
