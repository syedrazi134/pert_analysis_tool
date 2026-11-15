import express, { NextFunction, Request, Response } from 'express';
import CostEntry from '../models/CostEntry';
import { calculateSummary } from '../services/calculationService';
import { generateCSVReport, generatePDFReport } from '../services/reportService';

const router = express.Router();

/**
 * GET /api/report/pdf
 * Generate and stream a PDF cost report.
 */
router.get('/pdf', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const entries = await CostEntry.find().sort({ date: 1 });
    const summary = calculateSummary(entries);
    const pdfBuffer = await generatePDFReport(entries, summary);

    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="cost-report-${Date.now()}.pdf"`,
      'Content-Length': pdfBuffer.length,
    });

    res.send(pdfBuffer);
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/report/csv
 * Generate and stream a CSV cost report.
 */
router.get('/csv', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const entries = await CostEntry.find().sort({ date: 1 });
    const csv = generateCSVReport(entries);

    res.set({
      'Content-Type': 'text/csv',
      'Content-Disposition': `attachment; filename="cost-report-${Date.now()}.csv"`,
    });

    res.send(csv);
  } catch (err) {
    next(err);
  }
});

export default router;
