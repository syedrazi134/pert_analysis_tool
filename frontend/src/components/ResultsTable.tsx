import React from 'react';
import toast from 'react-hot-toast';
import { useCost } from '../context/CostContext';

/**
 * ResultsTable: Displays all cost entries in a tabular format.
 * Highlights rows where absolute % variance > 25% (anomalies).
 */
const ResultsTable: React.FC = () => {
  const { entries, summary, loading, removeEntry } = useCost();

  if (loading) return <p style={{ padding: 24 }}>Loading entries…</p>;

  if (entries.length === 0) {
    return (
      <section style={styles.card}>
        <p style={styles.empty}>No cost entries yet. Add one above or upload a file.</p>
      </section>
    );
  }

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this entry?')) return;
    try {
      await removeEntry(id);
    } catch {
      toast.error('Failed to delete entry');
    }
  };

  return (
    <section style={styles.card}>
      <h2 style={styles.heading}>📋 Cost Entries</h2>

      {/* Summary Cards */}
      {summary && (
        <div style={styles.summaryGrid}>
          <SummaryCard label="Total Estimated" value={`$${summary.totalEstimated.toFixed(2)}`} color="#667eea" />
          <SummaryCard label="Total Actual" value={`$${summary.totalActual.toFixed(2)}`} color="#4caf50" />
          <SummaryCard
            label="Total Variance"
            value={`$${summary.totalVariance.toFixed(2)}`}
            color={summary.totalVariance > 0 ? '#f44336' : '#4caf50'}
          />
          <SummaryCard
            label="Overall % Variance"
            value={`${summary.overallPercentageVariance.toFixed(1)}%`}
            color={Math.abs(summary.overallPercentageVariance) > 25 ? '#f44336' : '#ff9800'}
          />
          <SummaryCard label="Anomalies" value={`${summary.anomalies.length}`} color="#e91e63" />
        </div>
      )}

      {/* Table */}
      <div style={{ overflowX: 'auto' }}>
        <table style={styles.table}>
          <thead>
            <tr style={styles.headerRow}>
              {['Category', 'Description', 'Date', 'Estimated', 'Actual', 'Variance', '% Var', 'Actions'].map(
                (h) => <th key={h} style={styles.th}>{h}</th>
              )}
            </tr>
          </thead>
          <tbody>
            {entries.map((e) => {
              const isAnomaly = Math.abs(e.percentageVariance) > 25;
              return (
                <tr key={e._id} style={{ ...styles.row, ...(isAnomaly ? styles.anomalyRow : {}) }}>
                  <td style={styles.td}>{e.category}</td>
                  <td style={styles.td}>{e.description}</td>
                  <td style={styles.td}>{new Date(e.date).toLocaleDateString()}</td>
                  <td style={styles.td}>${e.estimatedCost.toFixed(2)}</td>
                  <td style={styles.td}>${e.actualCost.toFixed(2)}</td>
                  <td style={{ ...styles.td, color: e.variance > 0 ? '#f44336' : '#4caf50', fontWeight: 600 }}>
                    ${e.variance.toFixed(2)}
                  </td>
                  <td style={{ ...styles.td, color: Math.abs(e.percentageVariance) > 25 ? '#f44336' : 'inherit', fontWeight: isAnomaly ? 700 : 400 }}>
                    {e.percentageVariance.toFixed(1)}% {isAnomaly && '⚠️'}
                  </td>
                  <td style={styles.td}>
                    <button onClick={() => handleDelete(e._id)} style={styles.deleteBtn}>🗑️</button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
};

const SummaryCard: React.FC<{ label: string; value: string; color: string }> = ({ label, value, color }) => (
  <div style={{ ...styles.summaryCard, borderTop: `4px solid ${color}` }}>
    <p style={styles.summaryLabel}>{label}</p>
    <p style={{ ...styles.summaryValue, color }}>{value}</p>
  </div>
);

const styles: Record<string, React.CSSProperties> = {
  card: { background: '#fff', borderRadius: 12, padding: 24, boxShadow: '0 2px 12px rgba(0,0,0,0.08)', marginBottom: 24 },
  heading: { marginBottom: 16, fontSize: 18, color: '#1a1a2e' },
  empty: { color: '#888', textAlign: 'center', padding: '20px 0' },
  summaryGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 12, marginBottom: 24 },
  summaryCard: { background: '#f9f9f9', borderRadius: 8, padding: '12px 16px' },
  summaryLabel: { fontSize: 11, color: '#888', textTransform: 'uppercase', letterSpacing: 0.5, margin: 0 },
  summaryValue: { fontSize: 20, fontWeight: 700, margin: '4px 0 0' },
  table: { width: '100%', borderCollapse: 'collapse', fontSize: 13 },
  headerRow: { background: '#f0f2ff' },
  th: { padding: '10px 12px', textAlign: 'left', fontWeight: 600, color: '#555', whiteSpace: 'nowrap' },
  row: { borderBottom: '1px solid #f0f0f0', transition: 'background 0.15s' },
  anomalyRow: { background: '#fff9f9' },
  td: { padding: '10px 12px', color: '#333' },
  deleteBtn: { background: 'none', border: 'none', cursor: 'pointer', fontSize: 16 },
};

export default ResultsTable;
