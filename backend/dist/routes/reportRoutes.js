"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const CostEntry_1 = __importDefault(require("../models/CostEntry"));
const calculationService_1 = require("../services/calculationService");
const reportService_1 = require("../services/reportService");
const router = express_1.default.Router();
/**
 * GET /api/report/pdf
 * Generate and stream a PDF cost report.
 */
router.get('/pdf', async (_req, res, next) => {
    try {
        const entries = await CostEntry_1.default.find().sort({ date: 1 });
        const summary = (0, calculationService_1.calculateSummary)(entries);
        const pdfBuffer = await (0, reportService_1.generatePDFReport)(entries, summary);
        res.set({
            'Content-Type': 'application/pdf',
            'Content-Disposition': `attachment; filename="cost-report-${Date.now()}.pdf"`,
            'Content-Length': pdfBuffer.length,
        });
        res.send(pdfBuffer);
    }
    catch (err) {
        next(err);
    }
});
/**
 * GET /api/report/csv
 * Generate and stream a CSV cost report.
 */
router.get('/csv', async (_req, res, next) => {
    try {
        const entries = await CostEntry_1.default.find().sort({ date: 1 });
        const csv = (0, reportService_1.generateCSVReport)(entries);
        res.set({
            'Content-Type': 'text/csv',
            'Content-Disposition': `attachment; filename="cost-report-${Date.now()}.csv"`,
        });
        res.send(csv);
    }
    catch (err) {
        next(err);
    }
});
exports.default = router;
