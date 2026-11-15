"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = require("mongoose");
/**
 * Mongoose schema for cost entries.
 * Variance and percentageVariance are auto-calculated via pre-save hook.
 */
const CostEntrySchema = new mongoose_1.Schema({
    category: {
        type: String,
        required: [true, 'Category is required'],
        trim: true,
    },
    description: {
        type: String,
        required: [true, 'Description is required'],
        trim: true,
    },
    estimatedCost: {
        type: Number,
        required: [true, 'Estimated cost is required'],
        min: [0, 'Estimated cost cannot be negative'],
    },
    actualCost: {
        type: Number,
        required: [true, 'Actual cost is required'],
        min: [0, 'Actual cost cannot be negative'],
    },
    variance: {
        type: Number,
        default: 0,
    },
    percentageVariance: {
        type: Number,
        default: 0,
    },
    date: {
        type: Date,
        default: Date.now,
    },
}, {
    timestamps: true,
});
/**
 * Pre-save hook: automatically compute variance and percentage variance
 * before persisting to the database.
 */
CostEntrySchema.pre('save', function (next) {
    this.variance = this.actualCost - this.estimatedCost;
    this.percentageVariance =
        this.estimatedCost !== 0
            ? ((this.variance / this.estimatedCost) * 100)
            : 0;
    next();
});
const CostEntry = (0, mongoose_1.model)('CostEntry', CostEntrySchema);
exports.default = CostEntry;
