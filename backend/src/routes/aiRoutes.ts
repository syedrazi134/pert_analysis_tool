import express, { NextFunction, Request, Response } from 'express';
import CostEntry from '../models/CostEntry';
import { calculateSummary } from '../services/calculationService';
import { generateCostAnalysis } from '../services/geminiService';

const router = express.Router();

/**
 * POST /api/ai/analyse
 * Fetch all cost entries, compute summary, then call Gemini AI.
 * Returns the AI-generated analysis text.
 */
router.post('/analyse', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const entries = await CostEntry.find().sort({ date: 1 });

    if (entries.length === 0) {
      res.status(400).json({
        success: false,
        message: 'No cost entries found. Please add data before running analysis.',
      });
      return;
    }

    const summary = calculateSummary(entries);
    const analysis = await generateCostAnalysis(entries, summary);

    res.json({ success: true, analysis, summary });
  } catch (err) {
    next(err);
  }
});

export default router;
