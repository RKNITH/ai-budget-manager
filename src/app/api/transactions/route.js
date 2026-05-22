import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Transaction from '@/models/Transaction';
import Budget from '@/models/Budget';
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
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const type = searchParams.get('type');
    const category = searchParams.get('category');
    const month = searchParams.get('month');
    const year = searchParams.get('year');

    const filter = { userId };
    if (type) filter.type = type;
    if (category) filter.category = category;

    if (month && year) {
      const startDate = new Date(parseInt(year), parseInt(month) - 1, 1);
      const endDate = new Date(parseInt(year), parseInt(month), 0, 23, 59, 59);
      filter.date = { $gte: startDate, $lte: endDate };
    }

    const total = await Transaction.countDocuments(filter);
    const transactions = await Transaction.find(filter)
      .sort({ date: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    // Stats for the filtered period
    const allFiltered = await Transaction.find(filter);
    const totalIncome = allFiltered.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
    const totalExpense = allFiltered.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);

    return NextResponse.json({ transactions, total, page, totalIncome, totalExpense, balance: totalIncome - totalExpense });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const userId = await getUser(request);
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    await connectDB();
    const body = await request.json();
    const { type, amount, category, description, date, paymentMethod, tags, notes, isRecurring } = body;

    if (!type || !amount || !category || !description) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const transaction = await Transaction.create({
      userId, type, amount, category, description,
      date: date ? new Date(date) : new Date(),
      paymentMethod, tags, notes, isRecurring
    });

    // Update budget spent if expense
    if (type === 'expense') {
      const txDate = new Date(transaction.date);
      await Budget.findOneAndUpdate(
        { userId, category, month: txDate.getMonth() + 1, year: txDate.getFullYear() },
        { $inc: { spent: amount }, updatedAt: new Date() }
      );
    }

    return NextResponse.json({ transaction }, { status: 201 });
  } catch (error) {
    console.error(error);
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

    const transaction = await Transaction.findOne({ _id: id, userId });
    if (!transaction) return NextResponse.json({ error: 'Not found' }, { status: 404 });

    // Reverse budget spent
    if (transaction.type === 'expense') {
      const txDate = new Date(transaction.date);
      await Budget.findOneAndUpdate(
        { userId, category: transaction.category, month: txDate.getMonth() + 1, year: txDate.getFullYear() },
        { $inc: { spent: -transaction.amount }, updatedAt: new Date() }
      );
    }

    await Transaction.deleteOne({ _id: id });
    return NextResponse.json({ message: 'Deleted successfully' });
  } catch (error) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
