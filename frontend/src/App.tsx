import React, { useEffect } from 'react';
import { Toaster } from 'react-hot-toast';
import AISummary from './components/AISummary';
import ChartArea from './components/ChartArea';
import DataEntryForm from './components/DataEntryForm';
import FileUpload from './components/FileUpload';
import ReportDownload from './components/ReportDownload';
import ResultsTable from './components/ResultsTable';
import { CostProvider, useCost } from './context/CostContext';

/**
 * Inner app that has access to CostContext.
 */
const AppInner: React.FC = () => {
  const { fetchEntries } = useCost();

  useEffect(() => {
    fetchEntries();
  }, [fetchEntries]);

  return (
    <div style={styles.root}>
      {/* ── Header ─────────────────────────────────────────────────────── */}
      <header style={styles.header}>
        <div style={styles.headerInner}>
          <h1 style={styles.title}>💰 Cost Analysis Tool</h1>
          <p style={styles.subtitle}>
            Track estimated vs actual costs, visualise variances, and get AI-powered insights.
          </p>
        </div>
      </header>

      {/* ── Main Content ───────────────────────────────────────────────── */}
      <main style={styles.main}>
        {/* Input Row */}
        <div style={styles.inputRow}>
          <div style={styles.inputLeft}>
            <DataEntryForm />
          </div>
          <div style={styles.inputRight}>
            <FileUpload />
            <ReportDownload />
          </div>
        </div>

        {/* Results & Charts */}
        <ResultsTable />
        <ChartArea />
        <AISummary />
      </main>
    </div>
  );
};

/**
 * Root App: wraps everything in the CostProvider.
 */
const App: React.FC = () => (
  <CostProvider>
    <Toaster position="top-right" />
    <AppInner />
  </CostProvider>
);

const styles: Record<string, React.CSSProperties> = {
  root: {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #f5f7fa 0%, #e8ecf1 100%)',
    fontFamily: "'Segoe UI', system-ui, sans-serif",
  },
  header: {
    background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)',
    color: '#fff',
    padding: '32px 24px',
  },
  headerInner: { maxWidth: 1200, margin: '0 auto' },
  title: { fontSize: 28, fontWeight: 700, margin: 0, marginBottom: 6 },
  subtitle: { fontSize: 14, opacity: 0.75, margin: 0 },
  main: { maxWidth: 1200, margin: '32px auto', padding: '0 24px' },
  inputRow: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: 24,
    marginBottom: 0,
    alignItems: 'start',
  },
  inputLeft: {},
  inputRight: {},
};

export default App;
