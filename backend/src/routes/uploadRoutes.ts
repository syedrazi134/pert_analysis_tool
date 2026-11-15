import csv from 'csv-parser';
import express, { NextFunction, Request, Response } from 'express';
import fs from 'fs';
import multer from 'multer';
import os from 'os';
import path from 'path';
import * as XLSX from 'xlsx';
import CostEntry from '../models/CostEntry';

const router = express.Router();

/** Store uploads in the platform's temporary directory. */
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, os.tmpdir()),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `upload-${Date.now()}${ext}`);
  },
});

const upload = multer({
  storage,
  fileFilter: (_req, file, cb) => {
    const allowed = ['.csv', '.xlsx', '.xls'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowed.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error('Only CSV and Excel files are allowed'));
    }
  },
  limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB
});

/**
 * Parse a CSV file into an array of raw objects.
 */
const parseCSV = (filePath: string): Promise<Record<string, string>[]> =>
  new Promise((resolve, reject) => {
    const results: Record<string, string>[] = [];
    fs.createReadStream(filePath)
      .pipe(csv())
      .on('data', (row) => results.push(row))
      .on('end', () => resolve(results))
      .on('error', reject);
  });

/**
 * Map a raw row (from CSV or Excel) to CostEntry fields.
 */
const normaliseHeader = (header: string): string =>
  header.replace(/^\uFEFF/, '').trim().toLowerCase().replace(/[\s-]+/g, '_');

const mapRowToEntry = (row: Record<string, string | number>, rowNumber: number) => {
  const normalised = Object.fromEntries(
    Object.entries(row).map(([key, value]) => [normaliseHeader(key), value])
  );
  const estimatedCost = Number(normalised.estimated_cost ?? normalised.estimatedcost);
  const actualCost = Number(normalised.actual_cost ?? normalised.actualcost);
  const rawDate = normalised.date;
  const date = rawDate === undefined || rawDate === ''
    ? new Date()
    : new Date(String(rawDate));
  const category = String(normalised.category ?? '').trim();
  const description = String(normalised.description ?? '').trim();

  if (!category || !description || !Number.isFinite(estimatedCost) || estimatedCost < 0 ||
      !Number.isFinite(actualCost) || actualCost < 0 || Number.isNaN(date.getTime())) {
    throw new Error(
      `Invalid data in row ${rowNumber}: category, description, non-negative estimatedCost/actualCost, and a valid date are required`
    );
  }

  const variance = actualCost - estimatedCost;
  return {
    category,
    description,
    estimatedCost,
    actualCost,
    variance,
    percentageVariance: estimatedCost !== 0 ? (variance / estimatedCost) * 100 : 0,
    date,
  };
};

/**
 * POST /api/upload
 * Accept a CSV or Excel file and bulk-insert cost entries.
 */
router.post(
  '/',
  upload.single('file'),
  async (req: Request, res: Response, next: NextFunction) => {
    let uploadedPath: string | undefined;
    try {
      if (!req.file) {
        res.status(400).json({ success: false, message: 'No file uploaded' });
        return;
      }
      uploadedPath = req.file.path;

      const ext = path.extname(req.file.originalname).toLowerCase();
      let rawRows: Record<string, string | number>[] = [];

      if (ext === '.csv') {
        rawRows = (await parseCSV(req.file.path)) as Record<string, string | number>[];
      } else {
        // Excel: read first sheet
        const workbook = XLSX.readFile(req.file.path, { cellDates: true });
        const sheetName = workbook.SheetNames[0];
        rawRows = XLSX.utils.sheet_to_json<Record<string, string | number>>(
          workbook.Sheets[sheetName]
        );
      }

      if (rawRows.length === 0) {
        res.status(400).json({ success: false, message: 'File contains no data rows' });
        return;
      }

      const entries = rawRows.map((row, index) => mapRowToEntry(row, index + 2));

      const saved = await CostEntry.insertMany(entries);

      res.status(201).json({
        success: true,
        message: `${saved.length} entries imported successfully`,
        data: saved,
      });
    } catch (err) {
      next(err);
    } finally {
      if (uploadedPath) {
        await fs.promises.unlink(uploadedPath).catch(() => undefined);
      }
    }
  }
);

export default router;
