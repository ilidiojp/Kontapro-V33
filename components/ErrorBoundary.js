import React from 'react';

/**
 * ErrorBoundary — captura erros de rendering em qualquer componente filho.
 * Envolve o router em App.js para que um crash num ecrã não deixe
 * o utilizador com um ecrã branco sem explicação.
 *
 * Uso:
 *   <ErrorBoundary>
 *     <App />
 *   </ErrorBoundary>
 */
export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    console.error('[ErrorBoundary] Erro capturado:', error, info);
  }

  handleReload() {
    window.location.reload();
  }

  handleReset() {
    this.setState({ hasError: false, error: null });
  }

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    const isDev = process.env.NODE_ENV === 'development';

    return (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '100vh',
          padding: '2rem',
          textAlign: 'center',
          fontFamily: 'sans-serif',
          background: 'var(--background, #f8f9fa)',
          color: 'var(--foreground, #1a1a1a)',
        }}
      >
        {/* Ícone de aviso simples */}
        <div
          style={{
            width: 64,
            height: 64,
            borderRadius: '50%',
            background: '#fee2e2',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '1.5rem',
            fontSize: 32,
          }}
        >
          ⚠️
        </div>

        <h1 style={{ fontSize: '1.4rem', fontWeight: 600, margin: '0 0 0.5rem' }}>
          Ocorreu um erro inesperado
        </h1>
        <p style={{ color: '#6b7280', margin: '0 0 2rem', maxWidth: 420, lineHeight: 1.6 }}>
          Algo correu mal nesta página. Os teus dados estão seguros — tenta recarregar
          a aplicação.
        </p>

        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', justifyContent: 'center' }}>
          <button
            onClick={this.handleReload}
            style={{
              padding: '0.6rem 1.4rem',
              borderRadius: 8,
              background: '#10b981',
              color: '#fff',
              border: 'none',
              fontWeight: 500,
              cursor: 'pointer',
              fontSize: '0.95rem',
            }}
          >
            Recarregar
          </button>
          <button
            onClick={this.handleReset.bind(this)}
            style={{
              padding: '0.6rem 1.4rem',
              borderRadius: 8,
              background: 'transparent',
              color: '#6b7280',
              border: '1px solid #d1d5db',
              fontWeight: 500,
              cursor: 'pointer',
              fontSize: '0.95rem',
            }}
          >
            Tentar novamente
          </button>
        </div>

        {/* Detalhes do erro só em desenvolvimento */}
        {isDev && this.state.error && (
          <details
            style={{
              marginTop: '2rem',
              padding: '1rem',
              background: '#1e1e1e',
              color: '#f87171',
              borderRadius: 8,
              textAlign: 'left',
              maxWidth: 640,
              width: '100%',
              fontSize: '0.78rem',
              fontFamily: 'monospace',
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-all',
            }}
          >
            <summary style={{ cursor: 'pointer', color: '#fca5a5', marginBottom: '0.5rem' }}>
              Detalhes do erro (dev only)
            </summary>
            {this.state.error.toString()}
            {'\n\n'}
            {this.state.error.stack}
          </details>
        )}
      </div>
    );
  }
}

export default ErrorBoundary;
