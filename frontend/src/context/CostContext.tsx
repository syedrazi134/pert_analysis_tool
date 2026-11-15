import React, {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useState,
} from 'react';
import toast from 'react-hot-toast';
import {
  CostEntry,
  CostSummary,
  NewCostEntry,
  createCostEntry,
  deleteCostEntry,
  getApiErrorMessage,
  getAllCosts,
  updateCostEntry,
  uploadFile,
} from '../services/api';

/**
 * Shape of the global cost context value.
 */
interface CostContextValue {
  entries: CostEntry[];
  summary: CostSummary | null;
  loading: boolean;
  aiAnalysis: string;
  aiLoading: boolean;
  fetchEntries: () => Promise<void>;
  addEntry: (entry: NewCostEntry) => Promise<void>;
  editEntry: (id: string, entry: Partial<NewCostEntry>) => Promise<void>;
  removeEntry: (id: string) => Promise<void>;
  handleFileUpload: (file: File) => Promise<void>;
  setAiAnalysis: (text: string) => void;
  setAiLoading: (loading: boolean) => void;
}

const CostContext = createContext<CostContextValue | null>(null);

/**
 * Provider wraps the entire app and exposes cost data + actions globally.
 */
export const CostProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [entries, setEntries] = useState<CostEntry[]>([]);
  const [summary, setSummary] = useState<CostSummary | null>(null);
  const [loading, setLoading] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState('');
  const [aiLoading, setAiLoading] = useState(false);

  const fetchEntries = useCallback(async () => {
    setLoading(true);
    try {
      const result = await getAllCosts();
      setEntries(result.data);
      setSummary(result.summary);
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Failed to load cost entries'));
    } finally {
      setLoading(false);
    }
  }, []);

  const addEntry = useCallback(async (entry: NewCostEntry) => {
    await createCostEntry(entry);
    await fetchEntries();
    toast.success('Entry added successfully');
  }, [fetchEntries]);

  const editEntry = useCallback(async (id: string, entry: Partial<NewCostEntry>) => {
    const updated = await updateCostEntry(id, entry);
    setEntries((prev) => prev.map((e) => (e._id === id ? updated : e)));
    await fetchEntries();
    toast.success('Entry updated');
  }, [fetchEntries]);

  const removeEntry = useCallback(async (id: string) => {
    await deleteCostEntry(id);
    setEntries((prev) => prev.filter((e) => e._id !== id));
    await fetchEntries();
    toast.success('Entry deleted');
  }, [fetchEntries]);

  const handleFileUpload = useCallback(async (file: File) => {
    setLoading(true);
    try {
      const result = await uploadFile(file);
      toast.success(result.message);
      await fetchEntries(); // Refresh list and summary
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'File upload failed'));
    } finally {
      setLoading(false);
    }
  }, [fetchEntries]);

  return (
    <CostContext.Provider
      value={{
        entries,
        summary,
        loading,
        aiAnalysis,
        aiLoading,
        fetchEntries,
        addEntry,
        editEntry,
        removeEntry,
        handleFileUpload,
        setAiAnalysis,
        setAiLoading,
      }}
    >
      {children}
    </CostContext.Provider>
  );
};

/**
 * Custom hook — throws if used outside <CostProvider>.
 */
export const useCost = (): CostContextValue => {
  const ctx = useContext(CostContext);
  if (!ctx) throw new Error('useCost must be used within a CostProvider');
  return ctx;
};
