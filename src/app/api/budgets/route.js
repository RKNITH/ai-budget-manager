import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Budget from '@/models/Budget';
import Transaction from '@/models/Transaction';
import { getTokenFromRequest, verifyToken } from '@/lib/auth';

async function getUser(request) {
  const token = getTokenFromRequest(request);
  if (!token) return null;
  const decoded = verifyToken(token);
  return decoded?.userId;
}

export async function GET(request) {
  try {
    const userId = await getUser(request);
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    await connectDB();
    const { searchParams } = new URL(request.url);
    const now = new Date();
    const month = parseInt(searchParams.get('month') || String(now.getMonth() + 1));
    const year = parseInt(searchParams.get('year') || String(now.getFullYear()));

    let budgets = await Budget.find({ userId, month, year });

    // Recalculate spent from transactions
    for (let budget of budgets) {
      const startDate = new Date(year, month - 1, 1);
      const endDate = new Date(year, month, 0, 23, 59, 59);
      const spent = await Transaction.aggregate([
        { $match: { userId: budget.userId, category: budget.category, type: 'expense', date: { $gte: startDate, $lte: endDate } } },
        { $group: { _id: null, total: { $sum: '$amount' } } }
      ]);
      budget.spent = spent[0]?.total || 0;
      await budget.save();
    }

    budgets = await Budget.find({ userId, month, year });
    return NextResponse.json({ budgets });
  } catch (error) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const userId = await getUser(request);
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    await connectDB();
    const { category, limit, month, year, alertThreshold, color } = await request.json();

    if (!category || !limit) {
      return NextResponse.json({ error: 'Category and limit required' }, { status: 400 });
    }

    const now = new Date();
    const budgetMonth = month || now.getMonth() + 1;
    const budgetYear = year || now.getFullYear();

    const existing = await Budget.findOne({ userId, category, month: budgetMonth, year: budgetYear });
    if (existing) {
      return NextResponse.json({ error: 'Budget for this category already exists this month' }, { status: 409 });
    }

    // Calculate current spent
    const startDate = new Date(budgetYear, budgetMonth - 1, 1);
    const endDate = new Date(budgetYear, budgetMonth, 0, 23, 59, 59);
    const spentAgg = await Transaction.aggregate([
      { $match: { userId: require('mongoose').Types.ObjectId.createFromHexString(userId), category, type: 'expense', date: { $gte: startDate, $lte: endDate } } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);

    const budget = await Budget.create({
      userId, category, limit, month: budgetMonth, year: budgetYear,
      alertThreshold: alertThreshold || 80,
      color: color || '#6366f1',
      spent: spentAgg[0]?.total || 0,
    });

    return NextResponse.json({ budget }, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

export async function PUT(request) {
  try {
    const userId = await getUser(request);
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    await connectDB();
    const { id, limit, alertThreshold, color } = await request.json();

    const budget = await Budget.findOneAndUpdate(
      { _id: id, userId },
      { limit, alertThreshold, color, updatedAt: new Date() },
      { new: true }
    );

    if (!budget) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return NextResponse.json({ budget });
  } catch (error) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    const userId = await getUser(request);
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    await connectDB();
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    await Budget.deleteOne({ _id: id, userId });
    return NextResponse.json({ message: 'Budget deleted' });
  } catch (error) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
