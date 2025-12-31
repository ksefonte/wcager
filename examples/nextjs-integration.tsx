import { useEffect, useState } from 'react';
import { checkContrast, ContrastViolation, clearHighlights } from 'wcager';

/**
 * Example: Next.js component for development-time contrast checking
 * Add this to your _app.tsx or layout.tsx in dev mode only
 */
export function ContrastDevTool() {
  const [violations, setViolations] = useState<ContrastViolation[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isChecking, setIsChecking] = useState(false);

  useEffect(() => {
    // Only run in development
    if (process.env.NODE_ENV !== 'development') {
      return;
    }

    // Add keyboard shortcut: Ctrl+Shift+C
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && e.key === 'C') {
        e.preventDefault();
        runCheck();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const runCheck = async () => {
    setIsChecking(true);
    clearHighlights();

    try {
      const result = await checkContrast({
        wcagConfig: { level: 'AA' },
        highlightViolations: true
      });

      setViolations(result.violations);
      setIsOpen(true);
    } catch (error) {
      console.error('Contrast check failed:', error);
    } finally {
      setIsChecking(false);
    }
  };

  const clearCheck = () => {
    clearHighlights();
    setViolations([]);
    setIsOpen(false);
  };

  // Only render in development
  if (process.env.NODE_ENV !== 'development') {
    return null;
  }

  return (
    <>
      {/* Floating button */}
      <button
        onClick={runCheck}
        disabled={isChecking}
        style={{
          position: 'fixed',
          bottom: '20px',
          right: '20px',
          zIndex: 9999,
          padding: '12px 20px',
          background: '#4f46e5',
          color: 'white',
          border: 'none',
          borderRadius: '8px',
          cursor: 'pointer',
          fontWeight: 'bold',
          boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
        }}
      >
        {isChecking ? 'Checking...' : '🎨 Check Contrast'}
      </button>

      {/* Results panel */}
      {isOpen && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            right: 0,
            width: '400px',
            height: '100vh',
            background: 'white',
            boxShadow: '-2px 0 10px rgba(0, 0, 0, 0.1)',
            zIndex: 10000,
            overflow: 'auto',
            padding: '20px'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
            <h2 style={{ margin: 0 }}>Contrast Report</h2>
            <button
              onClick={clearCheck}
              style={{
                background: 'transparent',
                border: 'none',
                fontSize: '24px',
                cursor: 'pointer'
              }}
            >
              ×
            </button>
          </div>

          <p>
            <strong>Violations found:</strong> {violations.length}
          </p>

          {violations.length === 0 ? (
            <p style={{ color: 'green', fontWeight: 'bold' }}>
              ✅ No contrast violations found!
            </p>
          ) : (
            <div style={{ marginTop: '20px' }}>
              {violations.map((violation, i) => (
                <div
                  key={i}
                  style={{
                    padding: '15px',
                    marginBottom: '15px',
                    background: '#fef2f2',
                    border: '1px solid #fecaca',
                    borderRadius: '6px'
                  }}
                  onClick={() => {
                    violation.element.scrollIntoView({ behavior: 'smooth', block: 'center' });
                  }}
                >
                  <h4 style={{ margin: '0 0 10px 0', fontSize: '14px', fontFamily: 'monospace' }}>
                    {violation.selector}
                  </h4>
                  <p style={{ fontSize: '12px', margin: '5px 0' }}>
                    <strong>Text:</strong> "{violation.textContent}"
                  </p>
                  <p style={{ fontSize: '12px', margin: '5px 0' }}>
                    <strong>Contrast:</strong> {violation.contrastRatio.toFixed(2)}:1
                    <br />
                    <strong>Required:</strong> {violation.requiredRatio}:1
                  </p>
                  <p style={{ fontSize: '12px', margin: '5px 0', color: '#666' }}>
                    {violation.isLargeText ? 'Large text' : 'Normal text'}
                  </p>
                </div>
              ))}
            </div>
          )}

          <p style={{ fontSize: '12px', color: '#666', marginTop: '20px' }}>
            Tip: Press <kbd>Ctrl+Shift+C</kbd> to run check
          </p>
        </div>
      )}
    </>
  );
}

/**
 * Usage in _app.tsx or layout.tsx:
 *
 * import { ContrastDevTool } from './components/ContrastDevTool';
 *
 * export default function App({ Component, pageProps }) {
 *   return (
 *     <>
 *       <Component {...pageProps} />
 *       <ContrastDevTool />
 *     </>
 *   );
 * }
 */
