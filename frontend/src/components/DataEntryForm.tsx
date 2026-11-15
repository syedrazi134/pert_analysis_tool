import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { useCost } from '../context/CostContext';

/**
 * DataEntryForm: Controlled form for adding a new cost entry manually.
 */
const DataEntryForm: React.FC = () => {
  const { addEntry, fetchEntries } = useCost();

  const [form, setForm] = useState({
    category: '',
    description: '',
    estimatedCost: '',
    actualCost: '',
    date: new Date().toISOString().split('T')[0],
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !form.category ||
      !form.description ||
      form.estimatedCost.trim() === '' ||
      form.actualCost.trim() === ''
    ) {
      toast.error('Please fill in all required fields');
      return;
    }
    const estimatedCost = Number(form.estimatedCost);
    const actualCost = Number(form.actualCost);
    if (
      !Number.isFinite(estimatedCost) ||
      !Number.isFinite(actualCost) ||
      estimatedCost < 0 ||
      actualCost < 0
    ) {
      toast.error('Costs must be valid non-negative numbers');
      return;
    }
    try {
      await addEntry({
        category: form.category,
        description: form.description,
        estimatedCost,
        actualCost,
        date: form.date,
      });
      await fetchEntries(); // refresh summary
      setForm({
        category: '',
        description: '',
        estimatedCost: '',
        actualCost: '',
        date: new Date().toISOString().split('T')[0],
      });
    } catch {
      toast.error('Failed to save entry');
    }
  };

  const categories = [
    'Labour', 'Materials', 'Equipment', 'Overhead',
    'Subcontractor', 'Software', 'Travel', 'Other',
  ];

  return (
    <section style={styles.card}>
      <h2 style={styles.heading}>➕ Add Cost Entry</h2>
      <form onSubmit={handleSubmit} style={styles.form}>
        {/* Category */}
        <div style={styles.field}>
          <label style={styles.label}>Category *</label>
          <select name="category" value={form.category} onChange={handleChange} style={styles.input}>
            <option value="">Select category…</option>
            {categories.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        {/* Description */}
        <div style={styles.field}>
          <label style={styles.label}>Description *</label>
          <input
            name="description"
            value={form.description}
            onChange={handleChange}
            placeholder="e.g. Q1 Software Licences"
            style={styles.input}
          />
        </div>

        {/* Estimated Cost */}
        <div style={styles.field}>
          <label style={styles.label}>Estimated Cost ($) *</label>
          <input
            name="estimatedCost"
            type="number"
            min="0"
            step="0.01"
            value={form.estimatedCost}
            onChange={handleChange}
            placeholder="0.00"
            style={styles.input}
          />
        </div>

        {/* Actual Cost */}
        <div style={styles.field}>
          <label style={styles.label}>Actual Cost ($) *</label>
          <input
            name="actualCost"
            type="number"
            min="0"
            step="0.01"
            value={form.actualCost}
            onChange={handleChange}
            placeholder="0.00"
            style={styles.input}
          />
        </div>

        {/* Date */}
        <div style={styles.field}>
          <label style={styles.label}>Date</label>
          <input
            name="date"
            type="date"
            value={form.date}
            onChange={handleChange}
            style={styles.input}
          />
        </div>

        <button type="submit" style={styles.button}>Save Entry</button>
      </form>
    </section>
  );
};

const styles: Record<string, React.CSSProperties> = {
  card: {
    background: '#fff',
    borderRadius: 12,
    padding: '24px',
    boxShadow: '0 2px 12px rgba(0,0,0,0.08)',
    marginBottom: 24,
  },
  heading: { marginBottom: 16, fontSize: 18, color: '#1a1a2e' },
  form: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 },
  field: { display: 'flex', flexDirection: 'column', gap: 4 },
  label: { fontSize: 13, fontWeight: 600, color: '#555' },
  input: {
    padding: '8px 12px',
    borderRadius: 8,
    border: '1.5px solid #ddd',
    fontSize: 14,
    outline: 'none',
  },
  button: {
    gridColumn: '1 / -1',
    padding: '12px',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    color: '#fff',
    border: 'none',
    borderRadius: 8,
    fontSize: 15,
    fontWeight: 600,
    cursor: 'pointer',
  },
};

export default DataEntryForm;
