import React from 'react';
import ReactMarkdown from 'react-markdown';
import toast from 'react-hot-toast';
import { useCost } from '../context/CostContext';
import { runAIAnalysis } from '../services/api';

/**
 * AISummary: Triggers Gemini AI analysis and renders the markdown result.
 */
const AISummary: React.FC = () => {
  const { entries, aiAnalysis, aiLoading, setAiAnalysis, setAiLoading } = useCost();

  const handleAnalyse = async () => {
    if (entries.length === 0) {
      toast.error('Add cost entries before running AI analysis');
      return;
    }
    setAiLoading(true);
    try {
      const result = await runAIAnalysis();
      setAiAnalysis(result.analysis);
      toast.success('AI analysis complete');
    } catch {
      toast.error('AI analysis failed. Check your GEMINI_API_KEY.');
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <section style={styles.card}>
      <div style={styles.header}>
        <h2 style={styles.heading}>🤖 AI Cost Analysis</h2>
        <button
          onClick={handleAnalyse}
          disabled={aiLoading}
          style={{ ...styles.button, ...(aiLoading ? styles.buttonDisabled : {}) }}
        >
          {aiLoading ? '⏳ Analysing…' : '✨ Run AI Analysis'}
        </button>
      </div>

      {aiAnalysis ? (
        <div style={styles.result}>
          <ReactMarkdown>{aiAnalysis}</ReactMarkdown>
        </div>
      ) : (
        <p style={styles.placeholder}>
          Click <strong>Run AI Analysis</strong> to generate a Gemini-powered cost summary,
          spot anomalies, and get actionable recommendations.
        </p>
      )}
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
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    flexWrap: 'wrap',
    gap: 12,
  },
  heading: { fontSize: 18, color: '#1a1a2e', margin: 0 },
  button: {
    padding: '10px 20px',
    background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
    color: '#fff',
    border: 'none',
    borderRadius: 8,
    fontSize: 14,
    fontWeight: 600,
    cursor: 'pointer',
  },
  buttonDisabled: { opacity: 0.6, cursor: 'not-allowed' },
  result: {
    background: '#f8f9ff',
    borderRadius: 8,
    padding: '16px 20px',
    fontSize: 14,
    lineHeight: 1.7,
    color: '#333',
  },
  placeholder: {
    color: '#aaa',
    fontSize: 14,
    textAlign: 'center',
    padding: '24px 0',
  },
};

export default AISummary;
