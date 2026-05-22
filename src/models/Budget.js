import mongoose from 'mongoose';

const BudgetSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  category: {
    type: String,
    required: true,
    enum: ['Food & Dining', 'Shopping', 'Transport', 'Entertainment', 'Health',
           'Education', 'Utilities', 'Housing', 'Travel', 'Investment', 'Other']
  },
  limit: { type: Number, required: true, min: 0 },
  spent: { type: Number, default: 0 },
  month: { type: Number, required: true },
  year: { type: Number, required: true },
  alertThreshold: { type: Number, default: 80 },
  color: { type: String, default: '#6366f1' },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

BudgetSchema.index({ userId: 1, month: 1, year: 1 });

export default mongoose.models.Budget || mongoose.model('Budget', BudgetSchema);
