import React, { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { useCost } from '../context/CostContext';

/**
 * FileUpload: Drag-and-drop zone for CSV / Excel files.
 * Delegates actual upload logic to the CostContext.
 */
const FileUpload: React.FC = () => {
  const { handleFileUpload, loading } = useCost();

  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      if (acceptedFiles.length > 0) {
        handleFileUpload(acceptedFiles[0]);
      }
    },
    [handleFileUpload]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'text/csv': ['.csv'],
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
      'application/vnd.ms-excel': ['.xls'],
    },
    multiple: false,
    disabled: loading,
  });

  return (
    <section style={styles.card}>
      <h2 style={styles.heading}>📂 Upload File</h2>
      <p style={styles.hint}>
        CSV columns: <code>category, description, estimated_cost, actual_cost, date</code>
      </p>
      <div
        {...getRootProps()}
        style={{
          ...styles.dropzone,
          ...(isDragActive ? styles.dropzoneActive : {}),
          ...(loading ? styles.dropzoneDisabled : {}),
        }}
      >
        <input {...getInputProps()} />
        <span style={styles.icon}>{loading ? '⏳' : '📤'}</span>
        <p style={styles.text}>
          {loading
            ? 'Uploading…'
            : isDragActive
            ? 'Drop the file here!'
            : 'Drag & drop a CSV or Excel file, or click to browse'}
        </p>
      </div>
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
  heading: { marginBottom: 8, fontSize: 18, color: '#1a1a2e' },
  hint: { fontSize: 12, color: '#888', marginBottom: 16 },
  dropzone: {
    border: '2px dashed #667eea',
    borderRadius: 12,
    padding: '40px 24px',
    textAlign: 'center',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    background: '#f8f9ff',
  },
  dropzoneActive: { background: '#eef0ff', borderColor: '#764ba2' },
  dropzoneDisabled: { opacity: 0.5, cursor: 'not-allowed' },
  icon: { fontSize: 36 },
  text: { marginTop: 8, fontSize: 14, color: '#555' },
};

export default FileUpload;
