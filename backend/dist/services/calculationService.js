"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.computeEntryVariance = exports.calculateSummary = void 0;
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
const calculateSummary = (entries) => {
    const totalEstimated = entries.reduce((sum, e) => sum + e.estimatedCost, 0);
    const totalActual = entries.reduce((sum, e) => sum + e.actualCost, 0);
    const totalVariance = totalActual - totalEstimated;
    const overallPercentageVariance = totalEstimated !== 0
        ? (totalVariance / totalEstimated) * 100
        : 0;
    // Flag entries where absolute % variance exceeds threshold
    const anomalies = entries.filter((e) => Math.abs(e.percentageVariance) > ANOMALY_THRESHOLD);
    return {
        totalEstimated,
        totalActual,
        totalVariance,
        overallPercentageVariance,
        anomalies,
    };
};
exports.calculateSummary = calculateSummary;
/**
 * Compute variance for a single entry (useful for inline calculations).
 */
const computeEntryVariance = (estimated, actual) => {
    const variance = actual - estimated;
    const percentageVariance = estimated !== 0 ? (variance / estimated) * 100 : 0;
    return { variance, percentageVariance };
};
exports.computeEntryVariance = computeEntryVariance;
