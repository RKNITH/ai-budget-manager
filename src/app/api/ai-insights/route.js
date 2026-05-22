import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Transaction from '@/models/Transaction';
import Budget from '@/models/Budget';
import { getTokenFromRequest, verifyToken } from '@/lib/auth';
import { analyzeTransactions, generateBudgetAdvice, categorizeTrans } from '@/lib/gemini';

async function getUser(request) {
  const token = getTokenFromRequest(request);
  if (!token) return null;
  const decoded = verifyToken(token);
  return decoded?.userId;
}

export async function POST(request) {
  try {
    const userId = await getUser(request);
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    await connectDB();
    const body = await request.json();
    const { type, message, description, amount } = body;

    if (type === 'categorize') {
      const category = await categorizeTrans(description, amount);
      return NextResponse.json({ category: category.trim() });
    }

    const now = new Date();
    const startDate = new Date(now.getFullYear(), now.getMonth(), 1);

    const transactions = await Transaction.find({ userId, date: { $gte: startDate } }).sort({ date: -1 }).limit(50);
    const budgets = await Budget.find({ userId, month: now.getMonth() + 1, year: now.getFullYear() });

    const txData = transactions.map(t => ({
      date: t.date.toLocaleDateString('en-IN'),
      category: t.category,
      type: t.type,
      amount: t.amount,
      description: t.description,
    }));

    const budgetData = budgets.map(b => ({
      category: b.category,
      limit: b.limit,
      spent: b.spent,
    }));

    if (type === 'advice') {
      const income = transactions.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
      const expenses = transactions.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
      const savings = income - expenses;
      const advice = await generateBudgetAdvice(income, expenses, savings);
      return NextResponse.json({ response: advice });
    }

    const response = await analyzeTransactions(txData, budgetData, message || '');
    return NextResponse.json({ response });
  } catch (error) {
    console.error('AI error:', error);
    if (error.message?.includes('GEMINI_API_KEY')) {
      return NextResponse.json({ error: 'Please configure your Gemini API key in .env.local' }, { status: 503 });
    }
    return NextResponse.json({ error: 'AI service error: ' + error.message }, { status: 500 });
  }
}
