import { Component } from 'react';
import type { ErrorInfo, ReactNode } from 'react';

interface State {
  error: Error | null;
}

/** Si algo falla, mostramos una salida clara en vez de una pantalla en blanco. */
export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Recetario falló:', error, info.componentStack);
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="boot">
        <div className="card" style={{ maxWidth: 420, padding: 24 }}>
          <h2 style={{ marginTop: 0 }}>Algo se enredó</h2>
          <p className="muted-text">
            Guarda este mensaje y recarga la página. Tus semanas quedan en este navegador.
          </p>
          <code style={{ fontSize: 12, color: '#a04a34' }}>{this.state.error.message}</code>
          <button className="button primary block" onClick={() => location.reload()} type="button">
            Recargar
          </button>
        </div>
      </div>
    );
  }
}
