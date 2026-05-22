import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Transaction from '@/models/Transaction';
import Budget from '@/models/Budget';
import { getTokenFromRequest, verifyToken } from '@/lib/auth';

export async function GET(request) {
  try {
    const token = getTokenFromRequest(request);
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const decoded = verifyToken(token);
    if (!decoded) return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    const userId = decoded.userId;

    await connectDB();
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);

    // Current month stats
    const monthTransactions = await Transaction.find({
      userId, date: { $gte: startOfMonth, $lte: endOfMonth }
    });

    const monthIncome = monthTransactions.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
    const monthExpense = monthTransactions.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);

    // Category breakdown for expenses
    const categoryBreakdown = {};
    monthTransactions.filter(t => t.type === 'expense').forEach(t => {
      categoryBreakdown[t.category] = (categoryBreakdown[t.category] || 0) + t.amount;
    });

    // Daily spending for last 30 days
    const last30Days = new Date(now - 30 * 24 * 60 * 60 * 1000);
    const recentTransactions = await Transaction.find({
      userId, date: { $gte: last30Days }, type: 'expense'
    });

    const dailyData = {};
    recentTransactions.forEach(t => {
      const day = t.date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
      dailyData[day] = (dailyData[day] || 0) + t.amount;
    });

    // Last 6 months trend
    const monthlyTrend = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const end = new Date(now.getFullYear(), now.getMonth() - i + 1, 0, 23, 59, 59);
      const txs = await Transaction.find({ userId, date: { $gte: d, $lte: end } });
      const inc = txs.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
      const exp = txs.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
      monthlyTrend.push({
        month: d.toLocaleDateString('en-IN', { month: 'short', year: '2-digit' }),
        income: inc,
        expense: exp,
        savings: inc - exp,
      });
    }

    // Budgets
    const budgets = await Budget.find({ userId, month: now.getMonth() + 1, year: now.getFullYear() });

    // Recent transactions
    const recent = await Transaction.find({ userId }).sort({ date: -1 }).limit(5);

    return NextResponse.json({
      monthIncome,
      monthExpense,
      monthSavings: monthIncome - monthExpense,
      categoryBreakdown,
      dailyData,
      monthlyTrend,
      budgets,
      recentTransactions: recent,
      totalTransactions: await Transaction.countDocuments({ userId }),
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
