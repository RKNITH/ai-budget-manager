'use client';
import { useState, useEffect } from 'react';
import AppLayout from '@/components/AppLayout';
import toast from 'react-hot-toast';
import { Plus, Trash2, Edit2, X, Loader2, AlertTriangle, CheckCircle } from 'lucide-react';

const CATEGORIES = ['Food & Dining', 'Shopping', 'Transport', 'Entertainment', 'Health', 'Education', 'Utilities', 'Housing', 'Travel', 'Investment', 'Other'];
const COLORS = ['#7c6af7', '#5b8af0', '#22d3a0', '#f05b7a', '#f0a05b', '#f0d05b', '#1ab8d4', '#b45bef', '#ef4444', '#10b981', '#f59e0b'];

const fmt = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`;

export default function BudgetsPage() {
  const [budgets, setBudgets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editBudget, setEditBudget] = useState(null);
  const [form, setForm] = useState({ category: '', limit: '', alertThreshold: 80, color: '#7c6af7' });
  const [saving, setSaving] = useState(false);
  const now = new Date();
  const [month] = useState(now.getMonth() + 1);
  const [year] = useState(now.getFullYear());

  const token = () => localStorage.getItem('auth-token');

  const fetchBudgets = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/budgets?month=${month}&year=${year}`, { headers: { Authorization: `Bearer ${token()}` } });
      const d = await res.json();
      setBudgets(d.budgets || []);
    } catch { toast.error('Failed to load budgets'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchBudgets(); }, []);

  const openEdit = (budget) => {
    setEditBudget(budget);
    setForm({ category: budget.category, limit: budget.limit, alertThreshold: budget.alertThreshold, color: budget.color });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editBudget) {
        const res = await fetch('/api/budgets', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token()}` },
          body: JSON.stringify({ id: editBudget._id, limit: parseFloat(form.limit), alertThreshold: form.alertThreshold, color: form.color }),
        });
        if (!res.ok) throw new Error((await res.json()).error);
        toast.success('Budget updated!');
      } else {
        const res = await fetch('/api/budgets', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token()}` },
          body: JSON.stringify({ ...form, limit: parseFloat(form.limit), month, year }),
        });
        if (!res.ok) throw new Error((await res.json()).error);
        toast.success('Budget created!');
      }
      setShowModal(false);
      setEditBudget(null);
      setForm({ category: '', limit: '', alertThreshold: 80, color: '#7c6af7' });
      fetchBudgets();
    } catch (err) { toast.error(err.message); }
    finally { setSaving(false); }
  };

  const deleteBudget = async (id) => {
    if (!confirm('Delete this budget?')) return;
    try {
      await fetch(`/api/budgets?id=${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token()}` } });
      toast.success('Budget deleted');
      fetchBudgets();
    } catch { toast.error('Delete failed'); }
  };

  const totalBudget = budgets.reduce((s, b) => s + b.limit, 0);
  const totalSpent = budgets.reduce((s, b) => s + b.spent, 0);

  return (
    <AppLayout>
      <div style={{ padding: 'clamp(1rem, 3vw, 2rem)', maxWidth: '1100px', animation: 'fadeIn 0.4s ease' }}>
        <style>{`@keyframes fadeIn { from { opacity:0; transform:translateY(10px); } to { opacity:1; transform:translateY(0); } } @keyframes spin { to { transform: rotate(360deg); } }`}</style>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h1 style={{ fontSize: 'clamp(1.5rem, 3vw, 2rem)', fontWeight: '700', color: '#f0f0ff', letterSpacing: '-0.02em' }}>Budgets</h1>
            <p style={{ color: '#9090b0', marginTop: '4px', fontSize: '0.9rem' }}>{now.toLocaleString('en-IN', { month: 'long', year: 'numeric' })}</p>
          </div>
          <button onClick={() => { setEditBudget(null); setForm({ category: '', limit: '', alertThreshold: 80, color: '#7c6af7' }); setShowModal(true); }}
            style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 18px', background: 'linear-gradient(135deg, #7c6af7, #5b8af0)', border: 'none', borderRadius: '10px', color: '#fff', fontWeight: '600', cursor: 'pointer', fontSize: '0.9rem', fontFamily: 'Space Grotesk, sans-serif' }}>
            <Plus size={18} /> New Budget
          </button>
        </div>

        {/* Overview */}
        {budgets.length > 0 && (
          <div style={{ background: 'linear-gradient(135deg, rgba(124,106,247,0.1), rgba(91,138,240,0.05))', border: '1px solid rgba(124,106,247,0.2)', borderRadius: '16px', padding: '1.5rem', marginBottom: '1.5rem' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '1.5rem', marginBottom: '1rem' }}>
              <div>
                <div style={{ fontSize: '0.78rem', color: '#9090b0', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Total Budget</div>
                <div style={{ fontSize: '1.5rem', fontWeight: '700', color: '#f0f0ff' }}>{fmt(totalBudget)}</div>
              </div>
              <div>
                <div style={{ fontSize: '0.78rem', color: '#9090b0', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Total Spent</div>
                <div style={{ fontSize: '1.5rem', fontWeight: '700', color: '#f05b7a' }}>{fmt(totalSpent)}</div>
              </div>
              <div>
                <div style={{ fontSize: '0.78rem', color: '#9090b0', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Remaining</div>
                <div style={{ fontSize: '1.5rem', fontWeight: '700', color: '#22d3a0' }}>{fmt(totalBudget - totalSpent)}</div>
              </div>
              <div>
                <div style={{ fontSize: '0.78rem', color: '#9090b0', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Used</div>
                <div style={{ fontSize: '1.5rem', fontWeight: '700', color: '#7c6af7' }}>{totalBudget > 0 ? ((totalSpent / totalBudget) * 100).toFixed(1) : 0}%</div>
              </div>
            </div>
            <div style={{ height: '8px', background: '#2a2a3a', borderRadius: '4px', overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${Math.min(100, totalBudget > 0 ? (totalSpent / totalBudget) * 100 : 0)}%`, background: 'linear-gradient(90deg, #7c6af7, #5b8af0)', borderRadius: '4px', transition: 'width 0.5s ease' }} />
            </div>
          </div>
        )}

        {/* Budget Cards */}
        {loading ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1rem' }}>
            {[1,2,3].map(i => <div key={i} style={{ height: '180px', borderRadius: '16px', background: '#16161f', animation: 'shimmer 1.5s infinite', backgroundSize: '200% 100%', backgroundImage: 'linear-gradient(90deg, #16161f 25%, #1c1c28 50%, #16161f 75%)' }} />)}
          </div>
        ) : budgets.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '5rem 2rem', background: '#16161f', border: '1px solid #2a2a3a', borderRadius: '16px' }}>
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🎯</div>
            <h3 style={{ color: '#f0f0ff', fontWeight: '600', marginBottom: '8px' }}>No budgets set</h3>
            <p style={{ color: '#9090b0', fontSize: '0.9rem', marginBottom: '1.5rem' }}>Create budgets to track your spending limits</p>
            <button onClick={() => setShowModal(true)} style={{ padding: '10px 20px', background: 'linear-gradient(135deg, #7c6af7, #5b8af0)', border: 'none', borderRadius: '10px', color: '#fff', fontWeight: '600', cursor: 'pointer', fontFamily: 'Space Grotesk, sans-serif' }}>
              Create Budget
            </button>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1rem' }}>
            {budgets.map(budget => {
              const pct = budget.limit > 0 ? (budget.spent / budget.limit) * 100 : 0;
              const over = pct >= 100;
              const warning = pct >= budget.alertThreshold && !over;
              return (
                <div key={budget._id} style={{ background: '#16161f', border: `1px solid ${over ? 'rgba(240,91,122,0.3)' : warning ? 'rgba(240,160,91,0.3)' : '#2a2a3a'}`, borderRadius: '16px', padding: '1.5rem', transition: 'border-color 0.2s' }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '1rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: `${budget.color}20`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <div style={{ width: '14px', height: '14px', borderRadius: '50%', background: budget.color }} />
                      </div>
                      <div>
                        <div style={{ fontSize: '0.9rem', fontWeight: '600', color: '#f0f0ff' }}>{budget.category}</div>
                        {over ? (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#f05b7a', fontSize: '0.72rem', fontWeight: '600', marginTop: '2px' }}>
                            <AlertTriangle size={11} /> Over budget!
                          </div>
                        ) : warning ? (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#f0a05b', fontSize: '0.72rem', fontWeight: '600', marginTop: '2px' }}>
                            <AlertTriangle size={11} /> Near limit
                          </div>
                        ) : (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#22d3a0', fontSize: '0.72rem', fontWeight: '600', marginTop: '2px' }}>
                            <CheckCircle size={11} /> On track
                          </div>
                        )}
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <button onClick={() => openEdit(budget)} style={{ width: '28px', height: '28px', borderRadius: '8px', background: 'rgba(124,106,247,0.1)', border: 'none', color: '#7c6af7', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Edit2 size={13} />
                      </button>
                      <button onClick={() => deleteBudget(budget._id)} style={{ width: '28px', height: '28px', borderRadius: '8px', background: 'rgba(240,91,122,0.1)', border: 'none', color: '#f05b7a', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>

                  <div style={{ marginBottom: '10px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                      <span style={{ fontSize: '0.78rem', color: '#9090b0' }}>{fmt(budget.spent)} spent</span>
                      <span style={{ fontSize: '0.78rem', color: '#9090b0' }}>{fmt(budget.limit)} limit</span>
                    </div>
                    <div style={{ height: '6px', background: '#2a2a3a', borderRadius: '3px', overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${Math.min(100, pct)}%`, background: over ? '#f05b7a' : warning ? '#f0a05b' : budget.color, borderRadius: '3px', transition: 'width 0.5s ease' }} />
                    </div>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.78rem', color: over ? '#f05b7a' : '#9090b0' }}>
                      {over ? `${fmt(budget.spent - budget.limit)} over` : `${fmt(budget.limit - budget.spent)} left`}
                    </span>
                    <span style={{ fontSize: '1rem', fontWeight: '700', color: over ? '#f05b7a' : '#f0f0ff' }}>{pct.toFixed(0)}%</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem', backdropFilter: 'blur(4px)' }}>
          <div style={{ width: '100%', maxWidth: '440px', background: '#16161f', border: '1px solid #2a2a3a', borderRadius: '20px', padding: '2rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
              <h2 style={{ fontSize: '1.2rem', fontWeight: '700', color: '#f0f0ff' }}>{editBudget ? 'Edit Budget' : 'New Budget'}</h2>
              <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', color: '#9090b0', cursor: 'pointer' }}><X size={20} /></button>
            </div>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
              {!editBudget && (
                <div>
                  <label style={lbl}>Category</label>
                  <select required value={form.category} onChange={e => setForm(p => ({ ...p, category: e.target.value }))} style={{ ...inp, cursor: 'pointer' }}>
                    <option value="">Select category...</option>
                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
              )}
              <div>
                <label style={lbl}>Monthly Limit (₹)</label>
                <input type="number" required min="1" value={form.limit} onChange={e => setForm(p => ({ ...p, limit: e.target.value }))} placeholder="10000" style={inp} onFocus={e=>e.target.style.borderColor='#7c6af7'} onBlur={e=>e.target.style.borderColor='#2a2a3a'} />
              </div>
              <div>
                <label style={lbl}>Alert at {form.alertThreshold}% of budget</label>
                <input type="range" min="50" max="95" value={form.alertThreshold} onChange={e => setForm(p => ({ ...p, alertThreshold: parseInt(e.target.value) }))} style={{ width: '100%', accentColor: '#7c6af7', cursor: 'pointer' }} />
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: '#9090b0', marginTop: '4px' }}>
                  <span>50%</span><span>95%</span>
                </div>
              </div>
              <div>
                <label style={lbl}>Color</label>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  {COLORS.map(c => (
                    <button key={c} type="button" onClick={() => setForm(p => ({ ...p, color: c }))}
                      style={{ width: '28px', height: '28px', borderRadius: '50%', background: c, border: form.color === c ? '3px solid #fff' : '2px solid transparent', cursor: 'pointer', transition: 'all 0.15s' }} />
                  ))}
                </div>
              </div>
              <div style={{ display: 'flex', gap: '10px', marginTop: '8px' }}>
                <button type="button" onClick={() => setShowModal(false)} style={{ flex: 1, padding: '11px', background: '#1a1a24', border: '1px solid #2a2a3a', borderRadius: '10px', color: '#9090b0', cursor: 'pointer', fontFamily: 'Space Grotesk, sans-serif' }}>Cancel</button>
                <button type="submit" disabled={saving} style={{ flex: 1, padding: '11px', background: 'linear-gradient(135deg, #7c6af7, #5b8af0)', border: 'none', borderRadius: '10px', color: '#fff', fontWeight: '600', cursor: 'pointer', fontFamily: 'Space Grotesk, sans-serif', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
                  {saving ? <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} /> : editBudget ? 'Update' : 'Create Budget'}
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
