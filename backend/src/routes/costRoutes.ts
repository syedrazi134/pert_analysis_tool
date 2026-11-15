import express, { NextFunction, Request, Response } from 'express';
import CostEntry from '../models/CostEntry';
import { calculateSummary } from '../services/calculationService';

const router = express.Router();

/**
 * GET /api/costs
 * Retrieve all cost entries sorted by date descending.
 */
router.get('/', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const entries = await CostEntry.find().sort({ date: -1 });
    const summary = calculateSummary(entries);
    res.json({ success: true, data: entries, summary });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/costs
 * Create a single cost entry.
 * Body: { category, description, estimatedCost, actualCost, date? }
 */
router.post('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const entry = new CostEntry(req.body);
    await entry.save();
    res.status(201).json({ success: true, data: entry });
  } catch (err) {
    next(err);
  }
});

/**
 * PUT /api/costs/:id
 * Update an existing cost entry by ID.
 */
router.put('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    // runValidators ensures Mongoose validators are applied on update
    const entry = await CostEntry.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!entry) {
      res.status(404).json({ success: false, message: 'Entry not found' });
      return;
    }
    // Recalculate variance after update
    entry.variance = entry.actualCost - entry.estimatedCost;
    entry.percentageVariance =
      entry.estimatedCost !== 0
        ? (entry.variance / entry.estimatedCost) * 100
        : 0;
    await entry.save();
    res.json({ success: true, data: entry });
  } catch (err) {
    next(err);
  }
});

/**
 * DELETE /api/costs/:id
 * Remove a cost entry by ID.
 */
router.delete('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const entry = await CostEntry.findByIdAndDelete(req.params.id);
    if (!entry) {
      res.status(404).json({ success: false, message: 'Entry not found' });
      return;
    }
    res.json({ success: true, message: 'Entry deleted successfully' });
  } catch (err) {
    next(err);
  }
});

export default router;
