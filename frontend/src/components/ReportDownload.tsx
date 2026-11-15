import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { downloadCSV, downloadPDF } from '../services/api';

/**
 * ReportDownload: Buttons to download PDF or CSV reports from the backend.
 */
const ReportDownload: React.FC = () => {
  const [pdfLoading, setPdfLoading] = useState(false);
  const [csvLoading, setCsvLoading] = useState(false);

  const handlePDF = async () => {
    setPdfLoading(true);
    try {
      await downloadPDF();
      toast.success('PDF downloaded');
    } catch {
      toast.error('Failed to download PDF');
    } finally {
      setPdfLoading(false);
    }
  };

  const handleCSV = async () => {
    setCsvLoading(true);
    try {
      await downloadCSV();
      toast.success('CSV downloaded');
    } catch {
      toast.error('Failed to download CSV');
    } finally {
      setCsvLoading(false);
    }
  };

  return (
    <section style={styles.card}>
      <h2 style={styles.heading}>📥 Download Report</h2>
      <p style={styles.subtitle}>Export your cost data for offline review or sharing.</p>
      <div style={styles.buttonGroup}>
        <button
          onClick={handlePDF}
          disabled={pdfLoading}
          style={{ ...styles.btn, ...styles.pdfBtn, ...(pdfLoading ? styles.disabled : {}) }}
        >
          {pdfLoading ? '⏳ Generating…' : '📄 Download PDF'}
        </button>
        <button
          onClick={handleCSV}
          disabled={csvLoading}
          style={{ ...styles.btn, ...styles.csvBtn, ...(csvLoading ? styles.disabled : {}) }}
        >
          {csvLoading ? '⏳ Generating…' : '📊 Download CSV'}
        </button>
      </div>
    </section>
  );
};

const styles: Record<string, React.CSSProperties> = {
  card: {
    background: '#fff',
    borderRadius: 12,
    padding: 24,
    boxShadow: '0 2px 12px rgba(0,0,0,0.08)',
    marginBottom: 24,
  },
  heading: { marginBottom: 6, fontSize: 18, color: '#1a1a2e' },
  subtitle: { fontSize: 13, color: '#888', marginBottom: 16 },
  buttonGroup: { display: 'flex', gap: 12, flexWrap: 'wrap' },
  btn: {
    padding: '11px 24px',
    border: 'none',
    borderRadius: 8,
    fontSize: 14,
    fontWeight: 600,
    cursor: 'pointer',
    color: '#fff',
  },
  pdfBtn: { background: 'linear-gradient(135deg, #f44336 0%, #c62828 100%)' },
  csvBtn: { background: 'linear-gradient(135deg, #4caf50 0%, #2e7d32 100%)' },
  disabled: { opacity: 0.6, cursor: 'not-allowed' },
};

export default ReportDownload;
