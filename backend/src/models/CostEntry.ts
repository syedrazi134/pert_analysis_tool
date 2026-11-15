import { Document, model, Schema } from 'mongoose';

/**
 * Interface representing a single cost entry document.
 */
export interface ICostEntry extends Document {
  category: string;
  description: string;
  estimatedCost: number;
  actualCost: number;
  variance: number;
  percentageVariance: number;
  date: Date;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Mongoose schema for cost entries.
 * Variance and percentageVariance are auto-calculated via pre-save hook.
 */
const CostEntrySchema = new Schema<ICostEntry>(
  {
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
  },
  {
    timestamps: true,
  }
);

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

const CostEntry = model<ICostEntry>('CostEntry', CostEntrySchema);
export default CostEntry;
