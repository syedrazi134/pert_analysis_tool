"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const csv_parser_1 = __importDefault(require("csv-parser"));
const express_1 = __importDefault(require("express"));
const fs_1 = __importDefault(require("fs"));
const multer_1 = __importDefault(require("multer"));
const os_1 = __importDefault(require("os"));
const path_1 = __importDefault(require("path"));
const XLSX = __importStar(require("xlsx"));
const CostEntry_1 = __importDefault(require("../models/CostEntry"));
const router = express_1.default.Router();
/** Store uploads in the platform's temporary directory. */
const storage = multer_1.default.diskStorage({
    destination: (_req, _file, cb) => cb(null, os_1.default.tmpdir()),
    filename: (_req, file, cb) => {
        const ext = path_1.default.extname(file.originalname);
        cb(null, `upload-${Date.now()}${ext}`);
    },
});
const upload = (0, multer_1.default)({
    storage,
    fileFilter: (_req, file, cb) => {
        const allowed = ['.csv', '.xlsx', '.xls'];
        const ext = path_1.default.extname(file.originalname).toLowerCase();
        if (allowed.includes(ext)) {
            cb(null, true);
        }
        else {
            cb(new Error('Only CSV and Excel files are allowed'));
        }
    },
    limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB
});
/**
 * Parse a CSV file into an array of raw objects.
 */
const parseCSV = (filePath) => new Promise((resolve, reject) => {
    const results = [];
    fs_1.default.createReadStream(filePath)
        .pipe((0, csv_parser_1.default)())
        .on('data', (row) => results.push(row))
        .on('end', () => resolve(results))
        .on('error', reject);
});
/**
 * Map a raw row (from CSV or Excel) to CostEntry fields.
 */
const normaliseHeader = (header) => header.replace(/^\uFEFF/, '').trim().toLowerCase().replace(/[\s-]+/g, '_');
const mapRowToEntry = (row, rowNumber) => {
    const normalised = Object.fromEntries(Object.entries(row).map(([key, value]) => [normaliseHeader(key), value]));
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
        throw new Error(`Invalid data in row ${rowNumber}: category, description, non-negative estimatedCost/actualCost, and a valid date are required`);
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
router.post('/', upload.single('file'), async (req, res, next) => {
    let uploadedPath;
    try {
        if (!req.file) {
            res.status(400).json({ success: false, message: 'No file uploaded' });
            return;
        }
        uploadedPath = req.file.path;
        const ext = path_1.default.extname(req.file.originalname).toLowerCase();
        let rawRows = [];
        if (ext === '.csv') {
            rawRows = (await parseCSV(req.file.path));
        }
        else {
            // Excel: read first sheet
            const workbook = XLSX.readFile(req.file.path, { cellDates: true });
            const sheetName = workbook.SheetNames[0];
            rawRows = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName]);
        }
        if (rawRows.length === 0) {
            res.status(400).json({ success: false, message: 'File contains no data rows' });
            return;
        }
        const entries = rawRows.map((row, index) => mapRowToEntry(row, index + 2));
        const saved = await CostEntry_1.default.insertMany(entries);
        res.status(201).json({
            success: true,
            message: `${saved.length} entries imported successfully`,
            data: saved,
        });
    }
    catch (err) {
        next(err);
    }
    finally {
        if (uploadedPath) {
            await fs_1.default.promises.unlink(uploadedPath).catch(() => undefined);
        }
    }
});
exports.default = router;
