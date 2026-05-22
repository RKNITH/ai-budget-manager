'use client';
import { useState, useEffect, useCallback } from 'react';
import AppLayout from '@/components/AppLayout';
import toast from 'react-hot-toast';
import { Plus, Trash2, Search, Filter, Loader2, Sparkles, X, TrendingUp, TrendingDown } from 'lucide-react';

const CATEGORIES = {
  expense: ['Food & Dining', 'Shopping', 'Transport', 'Entertainment', 'Health', 'Education', 'Utilities', 'Housing', 'Travel', 'Investment', 'Other'],
  income: ['Salary', 'Freelance', 'Business', 'Investment', 'Income', 'Other'],
};
const PAYMENTS = ['Cash', 'UPI', 'Card', 'Net Banking', 'Other'];

const fmt = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`;

const emptyForm = { type: 'expense', amount: '', category: '', description: '', date: new Date().toISOString().split('T')[0], paymentMethod: 'UPI', notes: '', isRecurring: false };

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState([]);
  const [stats, setStats] = useState({ totalIncome: 0, totalExpense: 0, balance: 0 });
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('');
  const [filterCat, setFilterCat] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [aiLoading, setAiLoading] = useState(false);

  const token = () => localStorage.getItem('auth-token');

  const fetchTransactions = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: 15 });
      if (filterType) params.set('type', filterType);
      if (filterCat) params.set('category', filterCat);
      const res = await fetch(`/api/transactions?${params}`, { headers: { Authorization: `Bearer ${token()}` } });
      const d = await res.json();
      setTransactions(d.transactions || []);
      setTotal(d.total || 0);
      setStats({ totalIncome: d.totalIncome || 0, totalExpense: d.totalExpense || 0, balance: d.balance || 0 });
    } catch { toast.error('Failed to load'); }
    finally { setLoading(false); }
  }, [page, filterType, filterCat]);

  useEffect(() => { fetchTransactions(); }, [fetchTransactions]);

  const autoCategory = async () => {
    if (!form.description || !form.amount) return;
    setAiLoading(true);
    try {
      const res = await fetch('/api/ai-insights', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token()}` },
        body: JSON.stringify({ type: 'categorize', description: form.description, amount: form.amount }),
      });
      const d = await res.json();
      if (d.category) {
        setForm(p => ({ ...p, category: d.category }));
        toast.success(`Category set: ${d.category}`);
      }
    } catch { toast.error('AI categorization failed'); }
    finally { setAiLoading(false); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.category) { toast.error('Please select a category'); return; }
    setSaving(true);
    try {
      const res = await fetch('/api/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token()}` },
        body: JSON.stringify({ ...form, amount: parseFloat(form.amount) }),
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error);
      toast.success('Transaction added!');
      setShowModal(false);
      setForm(emptyForm);
      fetchTransactions();
    } catch (err) { toast.error(err.message); }
    finally { setSaving(false); }
  };

  const deleteTransaction = async (id) => {
    if (!confirm('Delete this transaction?')) return;
    try {
      await fetch(`/api/transactions?id=${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token()}` } });
      toast.success('Deleted');
      fetchTransactions();
    } catch { toast.error('Delete failed'); }
  };

  const filtered = transactions.filter(t =>
    (!search || t.description.toLowerCase().includes(search.toLowerCase()) || t.category.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <AppLayout>
      <div style={{ padding: 'clamp(1rem, 3vw, 2rem)', maxWidth: '1200px', animation: 'fadeIn 0.4s ease' }}>
        <style>{`@keyframes fadeIn { from { opacity:0; transform:translateY(10px); } to { opacity:1; transform:translateY(0); } } @keyframes spin { to { transform: rotate(360deg); } }`}</style>

        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h1 style={{ fontSize: 'clamp(1.5rem, 3vw, 2rem)', fontWeight: '700', color: '#f0f0ff', letterSpacing: '-0.02em' }}>Transactions</h1>
            <p style={{ color: '#9090b0', marginTop: '4px', fontSize: '0.9rem' }}>{total} total transactions</p>
          </div>
          <button onClick={() => setShowModal(true)} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 18px', background: 'linear-gradient(135deg, #7c6af7, #5b8af0)', border: 'none', borderRadius: '10px', color: '#fff', fontWeight: '600', cursor: 'pointer', fontSize: '0.9rem', fontFamily: 'Space Grotesk, sans-serif' }}>
            <Plus size={18} /> Add Transaction
          </button>
        </div>

        {/* Stats row */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
          {[
            { label: 'Total Income', value: fmt(stats.totalIncome), color: '#22d3a0', icon: <TrendingUp size={18} /> },
            { label: 'Total Expense', value: fmt(stats.totalExpense), color: '#f05b7a', icon: <TrendingDown size={18} /> },
            { label: 'Net Balance', value: fmt(stats.balance), color: stats.balance >= 0 ? '#7c6af7' : '#f05b7a', icon: '₹' },
          ].map((s, i) => (
            <div key={i} style={{ background: '#16161f', border: '1px solid #2a2a3a', borderRadius: '12px', padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: `${s.color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: s.color, fontSize: '16px', fontWeight: '700' }}>{s.icon}</div>
              <div>
                <div style={{ fontSize: '1.25rem', fontWeight: '700', color: s.color }}>{s.value}</div>
                <div style={{ fontSize: '0.78rem', color: '#9090b0' }}>{s.label}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div style={{ display: 'flex', gap: '10px', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: '200px', position: 'relative' }}>
            <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#9090b0' }} />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search transactions..."
              style={{ width: '100%', padding: '10px 12px 10px 36px', background: '#16161f', border: '1px solid #2a2a3a', borderRadius: '10px', color: '#f0f0ff', fontSize: '0.875rem', outline: 'none', fontFamily: 'Space Grotesk, sans-serif' }} />
          </div>
          <select value={filterType} onChange={e => setFilterType(e.target.value)}
            style={{ padding: '10px 12px', background: '#16161f', border: '1px solid #2a2a3a', borderRadius: '10px', color: '#f0f0ff', fontSize: '0.875rem', outline: 'none', cursor: 'pointer', fontFamily: 'Space Grotesk, sans-serif' }}>
            <option value="">All Types</option>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>
          <select value={filterCat} onChange={e => setFilterCat(e.target.value)}
            style={{ padding: '10px 12px', background: '#16161f', border: '1px solid #2a2a3a', borderRadius: '10px', color: '#f0f0ff', fontSize: '0.875rem', outline: 'none', cursor: 'pointer', fontFamily: 'Space Grotesk, sans-serif' }}>
            <option value="">All Categories</option>
            {[...CATEGORIES.expense, ...CATEGORIES.income].filter((v,i,a)=>a.indexOf(v)===i).map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        {/* Table */}
        <div style={{ background: '#16161f', border: '1px solid #2a2a3a', borderRadius: '16px', overflow: 'hidden' }}>
          {loading ? (
            <div style={{ padding: '3rem', textAlign: 'center' }}>
              <Loader2 size={28} color="#7c6af7" style={{ animation: 'spin 1s linear infinite', marginBottom: '8px' }} />
            </div>
          ) : filtered.length === 0 ? (
            <div style={{ padding: '4rem', textAlign: 'center', color: '#9090b0' }}>
              <div style={{ fontSize: '2rem', marginBottom: '12px' }}>💸</div>
              <p style={{ fontWeight: '500', marginBottom: '6px' }}>No transactions found</p>
              <p style={{ fontSize: '0.85rem', color: '#5a5a7a' }}>Add your first transaction to get started</p>
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid #2a2a3a' }}>
                    {['Date', 'Description', 'Category', 'Payment', 'Amount', ''].map(h => (
                      <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontSize: '0.75rem', fontWeight: '600', color: '#9090b0', textTransform: 'uppercase', letterSpacing: '0.05em', whiteSpace: 'nowrap' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((t, i) => (
                    <tr key={t._id} style={{ borderBottom: '1px solid #1a1a24', transition: 'background 0.15s' }}
                      onMouseEnter={e => e.currentTarget.style.background = '#1a1a24'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                      <td style={{ padding: '12px 16px', fontSize: '0.82rem', color: '#9090b0', whiteSpace: 'nowrap' }}>
                        {new Date(t.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: '2-digit' })}
                      </td>
                      <td style={{ padding: '12px 16px', maxWidth: '200px' }}>
                        <div style={{ fontSize: '0.875rem', fontWeight: '500', color: '#f0f0ff', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{t.description}</div>
                        {t.notes && <div style={{ fontSize: '0.75rem', color: '#9090b0', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{t.notes}</div>}
                      </td>
                      <td style={{ padding: '12px 16px' }}>
                        <span style={{ padding: '3px 10px', borderRadius: '100px', background: 'rgba(124,106,247,0.12)', color: '#7c6af7', fontSize: '0.75rem', fontWeight: '600', whiteSpace: 'nowrap' }}>{t.category}</span>
                      </td>
                      <td style={{ padding: '12px 16px', fontSize: '0.82rem', color: '#9090b0' }}>{t.paymentMethod}</td>
                      <td style={{ padding: '12px 16px', fontSize: '0.9rem', fontWeight: '700', color: t.type === 'income' ? '#22d3a0' : '#f05b7a', whiteSpace: 'nowrap' }}>
                        {t.type === 'income' ? '+' : '-'}{fmt(t.amount)}
                      </td>
                      <td style={{ padding: '12px 16px' }}>
                        <button onClick={() => deleteTransaction(t._id)}
                          style={{ width: '30px', height: '30px', borderRadius: '8px', background: 'rgba(240,91,122,0.1)', border: 'none', color: '#f05b7a', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Pagination */}
        {total > 15 && (
          <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginTop: '1.5rem' }}>
            <button disabled={page === 1} onClick={() => setPage(p => p - 1)} style={{ padding: '8px 16px', background: '#16161f', border: '1px solid #2a2a3a', borderRadius: '8px', color: '#f0f0ff', cursor: page === 1 ? 'not-allowed' : 'pointer', opacity: page === 1 ? 0.5 : 1, fontFamily: 'Space Grotesk, sans-serif' }}>
              Prev
            </button>
            <span style={{ padding: '8px 14px', color: '#9090b0', fontSize: '0.875rem' }}>Page {page} of {Math.ceil(total / 15)}</span>
            <button disabled={page >= Math.ceil(total / 15)} onClick={() => setPage(p => p + 1)} style={{ padding: '8px 16px', background: '#16161f', border: '1px solid #2a2a3a', borderRadius: '8px', color: '#f0f0ff', cursor: 'pointer', fontFamily: 'Space Grotesk, sans-serif' }}>
              Next
            </button>
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem', backdropFilter: 'blur(4px)' }}>
          <div style={{ width: '100%', maxWidth: '520px', background: '#16161f', border: '1px solid #2a2a3a', borderRadius: '20px', padding: '2rem', maxHeight: '90vh', overflow: 'auto' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
              <h2 style={{ fontSize: '1.25rem', fontWeight: '700', color: '#f0f0ff' }}>New Transaction</h2>
              <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', color: '#9090b0', cursor: 'pointer' }}><X size={20} /></button>
            </div>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {/* Type toggle */}
              <div style={{ display: 'flex', gap: '8px', background: '#111118', borderRadius: '10px', padding: '4px' }}>
                {['expense', 'income'].map(t => (
                  <button key={t} type="button" onClick={() => setForm(p => ({ ...p, type: t, category: '' }))}
                    style={{ flex: 1, padding: '8px', borderRadius: '8px', border: 'none', background: form.type === t ? (t === 'income' ? '#22d3a0' : '#f05b7a') : 'transparent', color: form.type === t ? '#fff' : '#9090b0', fontWeight: '600', cursor: 'pointer', fontSize: '0.875rem', textTransform: 'capitalize', fontFamily: 'Space Grotesk, sans-serif', transition: 'all 0.2s' }}>
                    {t}
                  </button>
                ))}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem' }}>
                <div>
                  <label style={lbl}>Amount (₹)</label>
                  <input type="number" required min="0.01" step="0.01" value={form.amount} onChange={e => setForm(p => ({ ...p, amount: e.target.value }))} placeholder="0.00" style={inp} onFocus={e=>e.target.style.borderColor='#7c6af7'} onBlur={e=>e.target.style.borderColor='#2a2a3a'} />
                </div>
                <div>
                  <label style={lbl}>Date</label>
                  <input type="date" required value={form.date} onChange={e => setForm(p => ({ ...p, date: e.target.value }))} style={inp} onFocus={e=>e.target.style.borderColor='#7c6af7'} onBlur={e=>e.target.style.borderColor='#2a2a3a'} />
                </div>
              </div>

              <div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                  <label style={lbl}>Description</label>
                  <button type="button" onClick={autoCategory} disabled={aiLoading || !form.description} style={{ display: 'flex', alignItems: 'center', gap: '4px', background: 'none', border: 'none', color: '#7c6af7', cursor: 'pointer', fontSize: '0.75rem', fontWeight: '600', fontFamily: 'Space Grotesk, sans-serif', opacity: (!form.description || aiLoading) ? 0.5 : 1 }}>
                    {aiLoading ? <Loader2 size={12} style={{ animation: 'spin 1s linear infinite' }} /> : <Sparkles size={12} />}
                    AI Categorize
                  </button>
                </div>
                <input required value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} placeholder="e.g. Lunch at Dominos" style={inp} onFocus={e=>e.target.style.borderColor='#7c6af7'} onBlur={e=>e.target.style.borderColor='#2a2a3a'} />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem' }}>
                <div>
                  <label style={lbl}>Category</label>
                  <select required value={form.category} onChange={e => setForm(p => ({ ...p, category: e.target.value }))} style={{ ...inp, cursor: 'pointer' }}>
                    <option value="">Select...</option>
                    {CATEGORIES[form.type].map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label style={lbl}>Payment Method</label>
                  <select value={form.paymentMethod} onChange={e => setForm(p => ({ ...p, paymentMethod: e.target.value }))} style={{ ...inp, cursor: 'pointer' }}>
                    {PAYMENTS.map(p => <option key={p} value={p}>{p}</option>)}
                  </select>
                </div>
              </div>

              <div>
                <label style={lbl}>Notes (optional)</label>
                <input value={form.notes} onChange={e => setForm(p => ({ ...p, notes: e.target.value }))} placeholder="Any additional notes..." style={inp} onFocus={e=>e.target.style.borderColor='#7c6af7'} onBlur={e=>e.target.style.borderColor='#2a2a3a'} />
              </div>

              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', userSelect: 'none' }}>
                <input type="checkbox" checked={form.isRecurring} onChange={e => setForm(p => ({ ...p, isRecurring: e.target.checked }))} style={{ width: '16px', height: '16px', accentColor: '#7c6af7' }} />
                <span style={{ fontSize: '0.875rem', color: '#9090b0' }}>Recurring transaction</span>
              </label>

              <div style={{ display: 'flex', gap: '10px', marginTop: '8px' }}>
                <button type="button" onClick={() => setShowModal(false)} style={{ flex: 1, padding: '11px', background: '#1a1a24', border: '1px solid #2a2a3a', borderRadius: '10px', color: '#9090b0', cursor: 'pointer', fontFamily: 'Space Grotesk, sans-serif' }}>Cancel</button>
                <button type="submit" disabled={saving} style={{ flex: 1, padding: '11px', background: 'linear-gradient(135deg, #7c6af7, #5b8af0)', border: 'none', borderRadius: '10px', color: '#fff', fontWeight: '600', cursor: 'pointer', fontFamily: 'Space Grotesk, sans-serif', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
                  {saving ? <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} /> : 'Add Transaction'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppLayout>
  );
}

const lbl = { display: 'block', fontSize: '0.82rem', fontWeight: '500', color: '#9090b0', marginBottom: '6px' };
const inp = { width: '100%', padding: '10px 12px', background: '#1a1a24', border: '1px solid #2a2a3a', borderRadius: '10px', color: '#f0f0ff', fontSize: '0.875rem', outline: 'none', transition: 'border-color 0.2s', fontFamily: 'Space Grotesk, sans-serif' };
