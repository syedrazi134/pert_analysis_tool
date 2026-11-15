import { ICostEntry } from '../models/CostEntry';

/**
 * Represents aggregated summary statistics across all cost entries.
 */
export interface CostSummary {
  totalEstimated: number;
  totalActual: number;
  totalVariance: number;
  overallPercentageVariance: number;
  anomalies: ICostEntry[];
}

/**
 * ANOMALY_THRESHOLD: entries whose absolute percentage variance exceeds
 * this value (25%) are flagged as anomalies.
 */
const ANOMALY_THRESHOLD = 25;

/**
 * Calculate summary statistics across an array of cost entries.
 *
 * @param entries - Array of cost entry documents
 * @returns CostSummary aggregated stats
 */
export const calculateSummary = (entries: ICostEntry[]): CostSummary => {
  const totalEstimated = entries.reduce((sum, e) => sum + e.estimatedCost, 0);
  const totalActual = entries.reduce((sum, e) => sum + e.actualCost, 0);
  const totalVariance = totalActual - totalEstimated;
  const overallPercentageVariance =
    totalEstimated !== 0
      ? (totalVariance / totalEstimated) * 100
      : 0;

  // Flag entries where absolute % variance exceeds threshold
  const anomalies = entries.filter(
    (e) => Math.abs(e.percentageVariance) > ANOMALY_THRESHOLD
  );

  return {
    totalEstimated,
    totalActual,
    totalVariance,
    overallPercentageVariance,
    anomalies,
  };
};

/**
 * Compute variance for a single entry (useful for inline calculations).
 */
export const computeEntryVariance = (
  estimated: number,
  actual: number
): { variance: number; percentageVariance: number } => {
  const variance = actual - estimated;
  const percentageVariance =
    estimated !== 0 ? (variance / estimated) * 100 : 0;
  return { variance, percentageVariance };
};
