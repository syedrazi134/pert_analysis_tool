"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const CostEntry_1 = __importDefault(require("../models/CostEntry"));
const calculationService_1 = require("../services/calculationService");
const geminiService_1 = require("../services/geminiService");
const router = express_1.default.Router();
/**
 * POST /api/ai/analyse
 * Fetch all cost entries, compute summary, then call Gemini AI.
 * Returns the AI-generated analysis text.
 */
router.post('/analyse', async (_req, res, next) => {
    try {
        const entries = await CostEntry_1.default.find().sort({ date: 1 });
        if (entries.length === 0) {
            res.status(400).json({
                success: false,
                message: 'No cost entries found. Please add data before running analysis.',
            });
            return;
        }
        const summary = (0, calculationService_1.calculateSummary)(entries);
        const analysis = await (0, geminiService_1.generateCostAnalysis)(entries, summary);
        res.json({ success: true, analysis, summary });
    }
    catch (err) {
        next(err);
    }
});
exports.default = router;
