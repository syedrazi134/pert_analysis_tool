"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const CostEntry_1 = __importDefault(require("../models/CostEntry"));
const calculationService_1 = require("../services/calculationService");
const router = express_1.default.Router();
/**
 * GET /api/costs
 * Retrieve all cost entries sorted by date descending.
 */
router.get('/', async (_req, res, next) => {
    try {
        const entries = await CostEntry_1.default.find().sort({ date: -1 });
        const summary = (0, calculationService_1.calculateSummary)(entries);
        res.json({ success: true, data: entries, summary });
    }
    catch (err) {
        next(err);
    }
});
/**
 * POST /api/costs
 * Create a single cost entry.
 * Body: { category, description, estimatedCost, actualCost, date? }
 */
router.post('/', async (req, res, next) => {
    try {
        const entry = new CostEntry_1.default(req.body);
        await entry.save();
        res.status(201).json({ success: true, data: entry });
    }
    catch (err) {
        next(err);
    }
});
/**
 * PUT /api/costs/:id
 * Update an existing cost entry by ID.
 */
router.put('/:id', async (req, res, next) => {
    try {
        // runValidators ensures Mongoose validators are applied on update
        const entry = await CostEntry_1.default.findByIdAndUpdate(req.params.id, req.body, {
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
    }
    catch (err) {
        next(err);
    }
});
/**
 * DELETE /api/costs/:id
 * Remove a cost entry by ID.
 */
router.delete('/:id', async (req, res, next) => {
    try {
        const entry = await CostEntry_1.default.findByIdAndDelete(req.params.id);
        if (!entry) {
            res.status(404).json({ success: false, message: 'Entry not found' });
            return;
        }
        res.json({ success: true, message: 'Entry deleted successfully' });
    }
    catch (err) {
        next(err);
    }
});
exports.default = router;
