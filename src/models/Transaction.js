import mongoose from 'mongoose';

const TransactionSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, enum: ['income', 'expense'], required: true },
  amount: { type: Number, required: true, min: 0 },
  category: {
    type: String,
    required: true,
    enum: ['Food & Dining', 'Shopping', 'Transport', 'Entertainment', 'Health',
           'Education', 'Utilities', 'Housing', 'Travel', 'Investment', 'Income',
           'Salary', 'Freelance', 'Business', 'Other']
  },
  description: { type: String, required: true, trim: true },
  date: { type: Date, default: Date.now },
  paymentMethod: { type: String, enum: ['Cash', 'UPI', 'Card', 'Net Banking', 'Other'], default: 'Other' },
  tags: [String],
  notes: { type: String, default: '' },
  isRecurring: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
});

TransactionSchema.index({ userId: 1, date: -1 });
TransactionSchema.index({ userId: 1, category: 1 });
TransactionSchema.index({ userId: 1, type: 1 });

export default mongoose.models.Transaction || mongoose.model('Transaction', TransactionSchema);
