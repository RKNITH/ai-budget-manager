'use client';
import { useState, useEffect } from 'react';
import AppLayout from '@/components/AppLayout';
import MarkdownText from '@/components/MarkdownText';
import { LineChart, Line, AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { TrendingUp, TrendingDown, Wallet, Target, ArrowUpRight, ArrowDownRight, Sparkles, RefreshCw } from 'lucide-react';
import Link from 'next/link';
import toast from 'react-hot-toast';

const COLORS = ['#7c6af7', '#5b8af0', '#22d3a0', '#f05b7a', '#f0a05b', '#f0d05b', '#1ab8d4', '#b45bef'];

const fmt = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`;

function StatCard({ title, value, sub, icon: Icon, color, trend }) {
  return (
    <div style={{ background: '#16161f', border: '1px solid #2a2a3a', borderRadius: '16px', padding: 'clamp(1rem, 3vw, 1.5rem)', transition: 'border-color 0.2s' }}
      onMouseEnter={e => e.currentTarget.style.borderColor = '#333345'}
      onMouseLeave={e => e.currentTarget.style.borderColor = '#2a2a3a'}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '1rem' }}>
        <div style={{ width: '42px', height: '42px', borderRadius: '12px', background: `${color}20`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Icon size={20} color={color} />
        </div>
        {trend !== undefined && (
          <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.72rem', fontWeight: '600', color: trend >= 0 ? '#22d3a0' : '#f05b7a' }}>
            {trend >= 0 ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />}
            {Math.abs(trend)}%
          </span>
        )}
      </div>
      <div style={{ fontSize: 'clamp(1.4rem, 4vw, 1.75rem)', fontWeight: '700', color: '#f0f0ff', letterSpacing: '-0.02em', marginBottom: '4px' }}>{value}</div>
      <div style={{ fontSize: '0.82rem', color: '#9090b0' }}>{title}</div>
      {sub && <div style={{ fontSize: '0.75rem', color: '#5a5a7a', marginTop: '4px' }}>{sub}</div>}
    </div>
  );
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: '#1c1c28', border: '1px solid #2a2a3a', borderRadius: '10px', padding: '10px 14px' }}>
      <p style={{ color: '#9090b0', fontSize: '12px', marginBottom: '6px' }}>{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color, fontSize: '13px', fontWeight: '600' }}>
          {p.name}: {fmt(p.value)}
        </p>
      ))}
    </div>
  );
};

export default function DashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [aiTip, setAiTip] = useState('');
  const [aiLoading, setAiLoading] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('auth-token');
      const res = await fetch('/api/dashboard', { headers: { Authorization: `Bearer ${token}` } });
      const d = await res.json();
      setData(d);
    } catch { toast.error('Failed to load dashboard'); }
    finally { setLoading(false); }
  };

  const getAiTip = async () => {
    setAiLoading(true);
    try {
      const token = localStorage.getItem('auth-token');
      const res = await fetch('/api/ai-insights', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ type: 'advice' }),
      });
      const d = await res.json();
      setAiTip(d.response || d.error);
    } catch { toast.error('AI unavailable'); }
    finally { setAiLoading(false); }
  };

  useEffect(() => { fetchData(); }, []);

  const pieData = data ? Object.entries(data.categoryBreakdown || {}).map(([name, value]) => ({ name, value })) : [];

  if (loading) return (
    <AppLayout>
      <div style={{ padding: '2rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
          {[1,2,3,4].map(i => <div key={i} style={{ height: '130px', borderRadius: '16px', background: '#16161f', animation: 'shimmer 1.5s infinite', backgroundSize: '200% 100%', backgroundImage: 'linear-gradient(90deg, #16161f 25%, #1c1c28 50%, #16161f 75%)' }} />)}
        </div>
      </div>
      <style>{`@keyframes shimmer { 0% { background-position: -200% 0; } 100% { background-position: 200% 0; } }`}</style>
    </AppLayout>
  );

  return (
    <AppLayout>
      <div style={{ padding: 'clamp(1rem, 3vw, 2rem)', maxWidth: '1400px', animation: 'fadeIn 0.4s ease' }}>
        <style>{`
          @keyframes fadeIn { from { opacity:0; transform:translateY(10px); } to { opacity:1; transform:translateY(0); } }
          @keyframes spin { to { transform: rotate(360deg); } }
          .dash-charts-row { display: grid; grid-template-columns: minmax(0, 1.8fr) minmax(0, 1fr); gap: 1rem; margin-bottom: 1.5rem; }
          .dash-bottom-row { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 1rem; }
          @media (max-width: 900px) {
            .dash-charts-row { grid-template-columns: 1fr !important; }
            .dash-bottom-row { grid-template-columns: 1fr !important; }
          }
        `}</style>

        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h1 style={{ fontSize: 'clamp(1.4rem, 4vw, 2rem)', fontWeight: '700', color: '#f0f0ff', letterSpacing: '-0.02em' }}>Dashboard</h1>
            <p style={{ color: '#9090b0', marginTop: '4px', fontSize: '0.875rem' }}>
              {new Date().toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}
            </p>
          </div>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <button onClick={fetchData} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 14px', background: '#16161f', border: '1px solid #2a2a3a', borderRadius: '10px', color: '#9090b0', cursor: 'pointer', fontSize: '0.82rem', fontFamily: 'Space Grotesk, sans-serif' }}>
              <RefreshCw size={13} /> Refresh
            </button>
            <Link href="/transactions" style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 16px', background: 'linear-gradient(135deg, #7c6af7, #5b8af0)', border: 'none', borderRadius: '10px', color: '#fff', fontSize: '0.82rem', fontWeight: '600', textDecoration: 'none' }}>
              + Add Transaction
            </Link>
          </div>
        </div>

        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
          <StatCard title="Monthly Income" value={fmt(data?.monthIncome)} icon={TrendingUp} color="#22d3a0" />
          <StatCard title="Monthly Expenses" value={fmt(data?.monthExpense)} icon={TrendingDown} color="#f05b7a" />
          <StatCard title="Net Savings" value={fmt(data?.monthSavings)} icon={Wallet} color="#7c6af7" sub={data?.monthIncome > 0 ? `${((data.monthSavings / data.monthIncome) * 100).toFixed(1)}% savings rate` : ''} />
          <StatCard title="Active Budgets" value={data?.budgets?.length || 0} icon={Target} color="#f0a05b" sub="This month" />
        </div>

        {/* Charts Row */}
        <div className="dash-charts-row">
          {/* Monthly Trend */}
          <div style={{ background: '#16161f', border: '1px solid #2a2a3a', borderRadius: '16px', padding: 'clamp(1rem, 3vw, 1.5rem)' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: '600', color: '#f0f0ff', marginBottom: '1.25rem' }}>6-Month Trend</h3>
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={data?.monthlyTrend || []}>
                <defs>
                  <linearGradient id="cIncome" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22d3a0" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#22d3a0" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="cExpense" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f05b7a" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#f05b7a" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e1e2a" />
                <XAxis dataKey="month" stroke="#5a5a7a" tick={{ fontSize: 11 }} />
                <YAxis stroke="#5a5a7a" tick={{ fontSize: 11 }} tickFormatter={(v) => `₹${(v/1000).toFixed(0)}k`} width={48} />
                <Tooltip content={<CustomTooltip />} />
                <Legend />
                <Area type="monotone" dataKey="income" stroke="#22d3a0" fill="url(#cIncome)" strokeWidth={2} name="Income" />
                <Area type="monotone" dataKey="expense" stroke="#f05b7a" fill="url(#cExpense)" strokeWidth={2} name="Expense" />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Category Pie */}
          <div style={{ background: '#16161f', border: '1px solid #2a2a3a', borderRadius: '16px', padding: 'clamp(1rem, 3vw, 1.5rem)' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: '600', color: '#f0f0ff', marginBottom: '1.25rem' }}>Expense Breakdown</h3>
            {pieData.length > 0 ? (
              <>
                <ResponsiveContainer width="100%" height={160}>
                  <PieChart>
                    <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={72} dataKey="value" stroke="none">
                      {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                    </Pie>
                    <Tooltip formatter={(v) => fmt(v)} />
                  </PieChart>
                </ResponsiveContainer>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginTop: '8px' }}>
                  {pieData.slice(0, 4).map((d, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: COLORS[i % COLORS.length], flexShrink: 0 }} />
                        <span style={{ fontSize: '0.78rem', color: '#9090b0', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '130px' }}>{d.name}</span>
                      </div>
                      <span style={{ fontSize: '0.78rem', fontWeight: '600', color: '#f0f0ff' }}>{fmt(d.value)}</span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div style={{ height: '200px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#5a5a7a', fontSize: '0.9rem' }}>
                No expense data yet
              </div>
            )}
          </div>
        </div>

        {/* Bottom Row */}
        <div className="dash-bottom-row">
          {/* Recent Transactions */}
          <div style={{ background: '#16161f', border: '1px solid #2a2a3a', borderRadius: '16px', padding: 'clamp(1rem, 3vw, 1.5rem)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: '600', color: '#f0f0ff' }}>Recent Transactions</h3>
              <Link href="/transactions" style={{ fontSize: '0.8rem', color: '#7c6af7', fontWeight: '500' }}>View all</Link>
            </div>
            {data?.recentTransactions?.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {data.recentTransactions.map((t) => (
                  <div key={t._id} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '10px', background: '#111118', borderRadius: '10px' }}>
                    <div style={{ width: '34px', height: '34px', borderRadius: '10px', background: t.type === 'income' ? 'rgba(34,211,160,0.1)' : 'rgba(240,91,122,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '13px', flexShrink: 0 }}>
                      {t.type === 'income' ? '↑' : '↓'}
                    </div>
                    <div style={{ flex: 1, overflow: 'hidden' }}>
                      <div style={{ fontSize: '0.85rem', fontWeight: '500', color: '#f0f0ff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{t.description}</div>
                      <div style={{ fontSize: '0.72rem', color: '#9090b0' }}>{t.category} · {new Date(t.date).toLocaleDateString('en-IN')}</div>
                    </div>
                    <div style={{ fontSize: '0.875rem', fontWeight: '600', color: t.type === 'income' ? '#22d3a0' : '#f05b7a', flexShrink: 0 }}>
                      {t.type === 'income' ? '+' : '-'}{fmt(t.amount)}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div style={{ textAlign: 'center', color: '#5a5a7a', padding: '2rem', fontSize: '0.9rem' }}>
                No transactions yet. <Link href="/transactions" style={{ color: '#7c6af7' }}>Add one!</Link>
              </div>
            )}
          </div>

          {/* AI Advisor */}
          <div style={{ background: 'linear-gradient(135deg, rgba(124,106,247,0.08), rgba(91,138,240,0.05))', border: '1px solid rgba(124,106,247,0.2)', borderRadius: '16px', padding: 'clamp(1rem, 3vw, 1.5rem)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '1rem' }}>
              <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'rgba(124,106,247,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Sparkles size={18} color="#7c6af7" />
              </div>
              <div>
                <h3 style={{ fontSize: '0.95rem', fontWeight: '600', color: '#f0f0ff' }}>AI Budget Advisor</h3>
                <p style={{ fontSize: '0.72rem', color: '#9090b0' }}>Powered by Gemini</p>
              </div>
            </div>

            {aiTip ? (
              <div style={{ background: 'rgba(0,0,0,0.2)', borderRadius: '10px', padding: '1rem', marginBottom: '1rem', maxHeight: '220px', overflow: 'auto' }}>
                <MarkdownText content={aiTip} />
              </div>
            ) : (
              <div style={{ background: 'rgba(0,0,0,0.2)', borderRadius: '10px', padding: '1.5rem', textAlign: 'center', marginBottom: '1rem' }}>
                <p style={{ color: '#9090b0', fontSize: '0.85rem', lineHeight: '1.6' }}>
                  Get personalized financial advice based on your spending patterns and budget goals.
                </p>
              </div>
            )}

            <button onClick={getAiTip} disabled={aiLoading}
              style={{ width: '100%', padding: '10px', background: 'linear-gradient(135deg, #7c6af7, #5b8af0)', border: 'none', borderRadius: '10px', color: '#fff', fontSize: '0.875rem', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', fontFamily: 'Space Grotesk, sans-serif', opacity: aiLoading ? 0.7 : 1 }}>
              {aiLoading ? (
                <><RefreshCw size={14} style={{ animation: 'spin 1s linear infinite' }} /> Analyzing...</>
              ) : (
                <><Sparkles size={14} /> {aiTip ? 'Refresh Advice' : 'Get AI Advice'}</>
              )}
            </button>
            <p style={{ textAlign: 'center', marginTop: '8px' }}>
              <Link href="/ai-insights" style={{ fontSize: '0.78rem', color: '#7c6af7' }}>Open full AI chat →</Link>
            </p>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
