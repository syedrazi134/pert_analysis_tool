import axios from 'axios';

/**
 * Axios instance pre-configured to hit the backend API.
 * During development the Vite proxy forwards /api → http://localhost:5000.
 */
const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
});

export const getApiErrorMessage = (error: unknown, fallback: string): string => {
  if (axios.isAxiosError(error)) {
    const message = error.response?.data?.message;
    if (typeof message === 'string' && message.trim()) return message;
  }
  return error instanceof Error && error.message ? error.message : fallback;
};

// ── Types ─────────────────────────────────────────────────────────────────────

export interface CostEntry {
  _id: string;
  category: string;
  description: string;
  estimatedCost: number;
  actualCost: number;
  variance: number;
  percentageVariance: number;
  date: string;
}

export interface CostSummary {
  totalEstimated: number;
  totalActual: number;
  totalVariance: number;
  overallPercentageVariance: number;
  anomalies: CostEntry[];
}

export interface NewCostEntry {
  category: string;
  description: string;
  estimatedCost: number;
  actualCost: number;
  date?: string;
}

// ── API Functions ─────────────────────────────────────────────────────────────

export const getAllCosts = async (): Promise<{ data: CostEntry[]; summary: CostSummary }> => {
  const res = await api.get('/costs');
  return res.data;
};

export const createCostEntry = async (entry: NewCostEntry): Promise<CostEntry> => {
  const res = await api.post('/costs', entry);
  return res.data.data;
};

export const updateCostEntry = async (
  id: string,
  entry: Partial<NewCostEntry>
): Promise<CostEntry> => {
  const res = await api.put(`/costs/${id}`, entry);
  return res.data.data;
};

export const deleteCostEntry = async (id: string): Promise<void> => {
  await api.delete(`/costs/${id}`);
};

export const uploadFile = async (
  file: File
): Promise<{ message: string; data: CostEntry[] }> => {
  const formData = new FormData();
  formData.append('file', file);
  const res = await api.post('/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return res.data;
};

export const runAIAnalysis = async (): Promise<{
  analysis: string;
  summary: CostSummary;
}> => {
  const res = await api.post('/ai/analyse');
  return res.data;
};

export const downloadPDF = async (): Promise<void> => {
  const res = await api.get('/report/pdf', { responseType: 'blob' });
  const url = URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = `cost-report-${Date.now()}.pdf`;
  link.click();
  URL.revokeObjectURL(url);
};

export const downloadCSV = async (): Promise<void> => {
  const res = await api.get('/report/csv', { responseType: 'blob' });
  const url = URL.createObjectURL(new Blob([res.data], { type: 'text/csv' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = `cost-report-${Date.now()}.csv`;
  link.click();
  URL.revokeObjectURL(url);
};
