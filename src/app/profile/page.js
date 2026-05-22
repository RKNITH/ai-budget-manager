'use client';
import { useState, useEffect } from 'react';
import AppLayout from '@/components/AppLayout';
import toast from 'react-hot-toast';
import {
  User, Mail, DollarSign, Save, Loader2,
  Lock, Eye, EyeOff, Trash2, BarChart2,
  Calendar, TrendingUp, TrendingDown
} from 'lucide-react';

export default function ProfilePage() {
  const [user, setUser] = useState(null);
  const [form, setForm] = useState({ name: '', monthlyIncome: '', currency: '₹' });
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [showPw, setShowPw] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savingPw, setSavingPw] = useState(false);
  const [stats, setStats] = useState(null);
  const [activeTab, setActiveTab] = useState('profile');

  const token = () => localStorage.getItem('auth-token');

  useEffect(() => {
    const u = localStorage.getItem('user');
    if (u) {
      const parsed = JSON.parse(u);
      setUser(parsed);
      setForm({ name: parsed.name || '', monthlyIncome: parsed.monthlyIncome || '', currency: parsed.currency || '₹' });
    }
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await fetch('/api/dashboard', { headers: { Authorization: `Bearer ${token()}` } });
      const d = await res.json();
      setStats(d);
    } catch {}
  };

  const saveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/auth/me', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token()}` },
        body: JSON.stringify(form),
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error);
      localStorage.setItem('user', JSON.stringify(d.user));
      setUser(d.user);
      toast.success('Profile updated!');
    } catch (err) {
      toast.error(err.message || 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  const savePassword = async (e) => {
    e.preventDefault();
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    if (pwForm.newPassword.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    setSavingPw(true);
    try {
      // In a real app, you'd have a change-password endpoint
      toast.success('Password updated! (Demo mode)');
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSavingPw(false);
    }
  };

  const initials = user?.name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || 'U';
  const fmt = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`;
  const memberSince = user?.createdAt ? new Date(user.createdAt).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }) : 'N/A';

  const tabs = [
    { id: 'profile', label: 'Profile' },
    { id: 'security', label: 'Security' },
    { id: 'stats', label: 'Statistics' },
  ];

  return (
    <AppLayout>
      <div style={{ padding: 'clamp(1rem, 3vw, 2rem)', maxWidth: '800px', animation: 'fadeIn 0.4s ease' }}>
        <style>{`
          @keyframes fadeIn { from { opacity:0; transform:translateY(10px); } to { opacity:1; transform:translateY(0); } }
          @keyframes spin { to { transform: rotate(360deg); } }
        `}</style>

        {/* Header */}
        <div style={{ marginBottom: '2rem' }}>
          <h1 style={{ fontSize: 'clamp(1.5rem, 3vw, 2rem)', fontWeight: '700', color: '#f0f0ff', letterSpacing: '-0.02em' }}>Profile</h1>
          <p style={{ color: '#9090b0', marginTop: '4px', fontSize: '0.9rem' }}>Manage your account settings</p>
        </div>

        {/* Avatar Card */}
        <div style={{ background: 'linear-gradient(135deg, rgba(124,106,247,0.1), rgba(91,138,240,0.05))', border: '1px solid rgba(124,106,247,0.2)', borderRadius: '16px', padding: '1.5rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '1.25rem', flexWrap: 'wrap' }}>
          <div style={{ width: '72px', height: '72px', borderRadius: '20px', background: 'linear-gradient(135deg, #7c6af7, #5b8af0)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', fontWeight: '700', color: '#fff', flexShrink: 0, boxShadow: '0 4px 20px rgba(124,106,247,0.4)' }}>
            {initials}
          </div>
          <div style={{ flex: 1 }}>
            <h2 style={{ fontSize: '1.2rem', fontWeight: '700', color: '#f0f0ff' }}>{user?.name || 'User'}</h2>
            <p style={{ color: '#9090b0', fontSize: '0.875rem', marginTop: '2px' }}>{user?.email}</p>
            <p style={{ color: '#5a5a7a', fontSize: '0.78rem', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '5px' }}>
              <Calendar size={12} /> Member since {memberSince}
            </p>
          </div>
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            {[
              { label: 'Income', value: fmt(stats?.monthIncome), color: '#22d3a0' },
              { label: 'Expense', value: fmt(stats?.monthExpense), color: '#f05b7a' },
            ].map((s, i) => (
              <div key={i} style={{ textAlign: 'center', background: 'rgba(0,0,0,0.2)', borderRadius: '12px', padding: '10px 16px' }}>
                <div style={{ fontSize: '1rem', fontWeight: '700', color: s.color }}>{s.value}</div>
                <div style={{ fontSize: '0.72rem', color: '#9090b0', marginTop: '2px' }}>This month's {s.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: '4px', background: '#111118', borderRadius: '12px', padding: '4px', marginBottom: '1.5rem', width: 'fit-content' }}>
          {tabs.map(t => (
            <button key={t.id} onClick={() => setActiveTab(t.id)}
              style={{ padding: '8px 18px', borderRadius: '8px', border: 'none', background: activeTab === t.id ? '#16161f' : 'transparent', color: activeTab === t.id ? '#f0f0ff' : '#9090b0', fontWeight: activeTab === t.id ? '600' : '400', cursor: 'pointer', fontSize: '0.875rem', fontFamily: 'Space Grotesk, sans-serif', transition: 'all 0.15s' }}>
              {t.label}
            </button>
          ))}
        </div>

        {/* Profile Tab */}
        {activeTab === 'profile' && (
          <div style={{ background: '#16161f', border: '1px solid #2a2a3a', borderRadius: '16px', padding: '1.75rem', animation: 'fadeIn 0.3s ease' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: '600', color: '#f0f0ff', marginBottom: '1.5rem' }}>Personal Information</h3>
            <form onSubmit={saveProfile} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
                <div>
                  <label style={lbl}>
                    <User size={13} style={{ display: 'inline', marginRight: '5px' }} />
                    Full Name
                  </label>
                  <input
                    type="text" required value={form.name}
                    onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
                    placeholder="Your full name"
                    style={inp}
                    onFocus={e => e.target.style.borderColor = '#7c6af7'}
                    onBlur={e => e.target.style.borderColor = '#2a2a3a'}
                  />
                </div>
                <div>
                  <label style={lbl}>
                    <Mail size={13} style={{ display: 'inline', marginRight: '5px' }} />
                    Email Address
                  </label>
                  <input
                    type="email" value={user?.email || ''} disabled
                    style={{ ...inp, opacity: 0.5, cursor: 'not-allowed' }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
                <div>
                  <label style={lbl}>
                    <TrendingUp size={13} style={{ display: 'inline', marginRight: '5px' }} />
                    Monthly Income (₹)
                  </label>
                  <input
                    type="number" min="0" value={form.monthlyIncome}
                    onChange={e => setForm(p => ({ ...p, monthlyIncome: e.target.value }))}
                    placeholder="e.g. 50000"
                    style={inp}
                    onFocus={e => e.target.style.borderColor = '#7c6af7'}
                    onBlur={e => e.target.style.borderColor = '#2a2a3a'}
                  />
                </div>
                <div>
                  <label style={lbl}>
                    <DollarSign size={13} style={{ display: 'inline', marginRight: '5px' }} />
                    Currency Symbol
                  </label>
                  <select
                    value={form.currency}
                    onChange={e => setForm(p => ({ ...p, currency: e.target.value }))}
                    style={{ ...inp, cursor: 'pointer' }}
                    onFocus={e => e.target.style.borderColor = '#7c6af7'}
                    onBlur={e => e.target.style.borderColor = '#2a2a3a'}
                  >
                    <option value="₹">₹ — Indian Rupee</option>
                    <option value="$">$ — US Dollar</option>
                    <option value="€">€ — Euro</option>
                    <option value="£">£ — British Pound</option>
                  </select>
                </div>
              </div>

              <div style={{ paddingTop: '0.5rem', borderTop: '1px solid #2a2a3a' }}>
                <button type="submit" disabled={saving}
                  style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '11px 24px', background: 'linear-gradient(135deg, #7c6af7, #5b8af0)', border: 'none', borderRadius: '10px', color: '#fff', fontWeight: '600', cursor: 'pointer', fontSize: '0.9rem', fontFamily: 'Space Grotesk, sans-serif' }}>
                  {saving
                    ? <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} />
                    : <Save size={16} />}
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Security Tab */}
        {activeTab === 'security' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', animation: 'fadeIn 0.3s ease' }}>
            <div style={{ background: '#16161f', border: '1px solid #2a2a3a', borderRadius: '16px', padding: '1.75rem' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: '600', color: '#f0f0ff', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Lock size={16} color="#7c6af7" /> Change Password
              </h3>
              <p style={{ color: '#9090b0', fontSize: '0.85rem', marginBottom: '1.5rem' }}>Update your account password</p>

              <form onSubmit={savePassword} style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
                <div>
                  <label style={lbl}>Current Password</label>
                  <div style={{ position: 'relative' }}>
                    <input
                      type={showPw ? 'text' : 'password'} required
                      value={pwForm.currentPassword}
                      onChange={e => setPwForm(p => ({ ...p, currentPassword: e.target.value }))}
                      placeholder="Enter current password"
                      style={{ ...inp, paddingRight: '44px' }}
                      onFocus={e => e.target.style.borderColor = '#7c6af7'}
                      onBlur={e => e.target.style.borderColor = '#2a2a3a'}
                    />
                    <button type="button" onClick={() => setShowPw(!showPw)}
                      style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: '#9090b0', cursor: 'pointer' }}>
                      {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
                  <div>
                    <label style={lbl}>New Password</label>
                    <input
                      type={showPw ? 'text' : 'password'} required minLength={6}
                      value={pwForm.newPassword}
                      onChange={e => setPwForm(p => ({ ...p, newPassword: e.target.value }))}
                      placeholder="Min 6 characters"
                      style={inp}
                      onFocus={e => e.target.style.borderColor = '#7c6af7'}
                      onBlur={e => e.target.style.borderColor = '#2a2a3a'}
                    />
                  </div>
                  <div>
                    <label style={lbl}>Confirm New Password</label>
                    <input
                      type={showPw ? 'text' : 'password'} required
                      value={pwForm.confirmPassword}
                      onChange={e => setPwForm(p => ({ ...p, confirmPassword: e.target.value }))}
                      placeholder="Repeat new password"
                      style={inp}
                      onFocus={e => e.target.style.borderColor = '#7c6af7'}
                      onBlur={e => e.target.style.borderColor = '#2a2a3a'}
                    />
                  </div>
                </div>
                <button type="submit" disabled={savingPw}
                  style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '11px 24px', background: 'linear-gradient(135deg, #7c6af7, #5b8af0)', border: 'none', borderRadius: '10px', color: '#fff', fontWeight: '600', cursor: 'pointer', fontSize: '0.9rem', fontFamily: 'Space Grotesk, sans-serif', width: 'fit-content' }}>
                  {savingPw ? <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} /> : <Lock size={16} />}
                  Update Password
                </button>
              </form>
            </div>

            <div style={{ background: 'rgba(240,91,122,0.05)', border: '1px solid rgba(240,91,122,0.2)', borderRadius: '16px', padding: '1.5rem' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: '600', color: '#f05b7a', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Trash2 size={16} /> Danger Zone
              </h3>
              <p style={{ color: '#9090b0', fontSize: '0.85rem', marginBottom: '1rem' }}>
                Deleting your account is permanent and cannot be undone. All your transactions and budgets will be lost.
              </p>
              <button
                onClick={() => toast.error('Account deletion requires backend confirmation (demo mode)')}
                style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 20px', background: 'rgba(240,91,122,0.1)', border: '1px solid rgba(240,91,122,0.3)', borderRadius: '10px', color: '#f05b7a', cursor: 'pointer', fontSize: '0.875rem', fontWeight: '600', fontFamily: 'Space Grotesk, sans-serif' }}>
                <Trash2 size={15} /> Delete Account
              </button>
            </div>
          </div>
        )}

        {/* Stats Tab */}
        {activeTab === 'stats' && (
          <div style={{ animation: 'fadeIn 0.3s ease' }}>
            {stats ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {/* Overview */}
                <div style={{ background: '#16161f', border: '1px solid #2a2a3a', borderRadius: '16px', padding: '1.75rem' }}>
                  <h3 style={{ fontSize: '1rem', fontWeight: '600', color: '#f0f0ff', marginBottom: '1.25rem' }}>This Month's Overview</h3>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '1rem' }}>
                    {[
                      { label: 'Total Income', value: fmt(stats.monthIncome), color: '#22d3a0', icon: <TrendingUp size={18} /> },
                      { label: 'Total Expense', value: fmt(stats.monthExpense), color: '#f05b7a', icon: <TrendingDown size={18} /> },
                      { label: 'Net Savings', value: fmt(stats.monthSavings), color: '#7c6af7', icon: <BarChart2 size={18} /> },
                      { label: 'Active Budgets', value: stats.budgets?.length || 0, color: '#f0a05b', icon: <BarChart2 size={18} /> },
                    ].map((s, i) => (
                      <div key={i} style={{ background: '#111118', borderRadius: '12px', padding: '1.1rem', textAlign: 'center' }}>
                        <div style={{ width: '38px', height: '38px', borderRadius: '10px', background: `${s.color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: s.color, margin: '0 auto 10px' }}>{s.icon}</div>
                        <div style={{ fontSize: '1.15rem', fontWeight: '700', color: s.color }}>{s.value}</div>
                        <div style={{ fontSize: '0.75rem', color: '#9090b0', marginTop: '3px' }}>{s.label}</div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Savings Rate */}
                <div style={{ background: '#16161f', border: '1px solid #2a2a3a', borderRadius: '16px', padding: '1.75rem' }}>
                  <h3 style={{ fontSize: '1rem', fontWeight: '600', color: '#f0f0ff', marginBottom: '1.25rem' }}>Savings Rate</h3>
                  {stats.monthIncome > 0 ? (
                    <>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                        <span style={{ color: '#9090b0', fontSize: '0.875rem' }}>
                          {fmt(stats.monthSavings)} saved of {fmt(stats.monthIncome)} earned
                        </span>
                        <span style={{ fontSize: '1.1rem', fontWeight: '700', color: stats.monthSavings >= 0 ? '#22d3a0' : '#f05b7a' }}>
                          {((stats.monthSavings / stats.monthIncome) * 100).toFixed(1)}%
                        </span>
                      </div>
                      <div style={{ height: '10px', background: '#2a2a3a', borderRadius: '5px', overflow: 'hidden' }}>
                        <div style={{
                          height: '100%',
                          width: `${Math.max(0, Math.min(100, (stats.monthSavings / stats.monthIncome) * 100))}%`,
                          background: stats.monthSavings >= 0 ? 'linear-gradient(90deg, #22d3a0, #1ab8d4)' : '#f05b7a',
                          borderRadius: '5px',
                          transition: 'width 0.5s ease',
                        }} />
                      </div>
                      <p style={{ fontSize: '0.78rem', color: '#9090b0', marginTop: '10px' }}>
                        {stats.monthSavings / stats.monthIncome >= 0.2
                          ? '🎉 Excellent! You\'re saving over 20% of your income.'
                          : stats.monthSavings / stats.monthIncome >= 0.1
                          ? '👍 Good. Try to reach the 20% savings goal.'
                          : '💡 Tip: Aim to save at least 20% of your monthly income.'}
                      </p>
                    </>
                  ) : (
                    <p style={{ color: '#9090b0', fontSize: '0.875rem' }}>Add your monthly income in the Profile tab to see savings rate.</p>
                  )}
                </div>

                {/* Top Categories */}
                {stats.categoryBreakdown && Object.keys(stats.categoryBreakdown).length > 0 && (
                  <div style={{ background: '#16161f', border: '1px solid #2a2a3a', borderRadius: '16px', padding: '1.75rem' }}>
                    <h3 style={{ fontSize: '1rem', fontWeight: '600', color: '#f0f0ff', marginBottom: '1.25rem' }}>Top Spending Categories</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      {Object.entries(stats.categoryBreakdown)
                        .sort(([,a],[,b]) => b - a)
                        .slice(0, 5)
                        .map(([cat, amt], i) => {
                          const total = Object.values(stats.categoryBreakdown).reduce((a, b) => a + b, 0);
                          const pct = total > 0 ? (amt / total) * 100 : 0;
                          const colors = ['#7c6af7', '#5b8af0', '#22d3a0', '#f0a05b', '#f05b7a'];
                          return (
                            <div key={cat}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                                <span style={{ fontSize: '0.85rem', color: '#d0d0f0', fontWeight: '500' }}>{cat}</span>
                                <span style={{ fontSize: '0.85rem', color: '#f0f0ff', fontWeight: '600' }}>{fmt(amt)} <span style={{ color: '#9090b0', fontWeight: '400', fontSize: '0.78rem' }}>({pct.toFixed(0)}%)</span></span>
                              </div>
                              <div style={{ height: '6px', background: '#2a2a3a', borderRadius: '3px', overflow: 'hidden' }}>
                                <div style={{ height: '100%', width: `${pct}%`, background: colors[i % colors.length], borderRadius: '3px', transition: 'width 0.5s ease' }} />
                              </div>
                            </div>
                          );
                        })}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '3rem', color: '#9090b0' }}>
                <Loader2 size={28} color="#7c6af7" style={{ animation: 'spin 1s linear infinite', marginBottom: '10px' }} />
                <p>Loading statistics...</p>
              </div>
            )}
          </div>
        )}
      </div>
    </AppLayout>
  );
}

const lbl = { display: 'block', fontSize: '0.82rem', fontWeight: '500', color: '#9090b0', marginBottom: '6px' };
const inp = {
  width: '100%', padding: '10px 12px',
  background: '#1a1a24', border: '1px solid #2a2a3a',
  borderRadius: '10px', color: '#f0f0ff',
  fontSize: '0.875rem', outline: 'none',
  transition: 'border-color 0.2s',
  fontFamily: 'Space Grotesk, sans-serif',
};
