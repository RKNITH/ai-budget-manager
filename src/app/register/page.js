'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { Wallet, Eye, EyeOff, Loader2 } from 'lucide-react';

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '', monthlyIncome: '' });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          password: form.password,
          monthlyIncome: parseFloat(form.monthlyIncome) || 0,
        }),
        credentials: 'include',
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      localStorage.setItem('auth-token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      toast.success('Account created! Welcome to FinanceAI');
      router.push('/dashboard');
    } catch (err) {
      toast.error(err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const update = (k) => (e) => setForm(p => ({ ...p, [k]: e.target.value }));
  const focusStyle = (e) => { e.target.style.borderColor = '#7c6af7'; };
  const blurStyle = (e) => { e.target.style.borderColor = '#2a2a3a'; };

  return (
    <div style={s.container}>
      <div style={s.bg}>
        <div style={s.orb1} />
        <div style={s.orb2} />
        <div style={s.grid} />
      </div>

      <div style={s.center}>
        <div style={s.logo}>
          <Wallet size={28} color="#7c6af7" />
          <span style={s.logoText}>FinanceAI</span>
        </div>

        <div style={s.card}>
          <div style={s.header}>
            <h2 style={s.title}>Create your account</h2>
            <p style={s.sub}>Start tracking your finances smarter</p>
          </div>

          <form onSubmit={handleSubmit} style={s.form}>
            <div style={s.row}>
              <Field label="Full Name" type="text" value={form.name} onChange={update('name')} placeholder="John Doe" onFocus={focusStyle} onBlur={blurStyle} required />
              <Field label="Monthly Income (₹)" type="number" value={form.monthlyIncome} onChange={update('monthlyIncome')} placeholder="50000" onFocus={focusStyle} onBlur={blurStyle} />
            </div>
            <Field label="Email Address" type="email" value={form.email} onChange={update('email')} placeholder="you@example.com" onFocus={focusStyle} onBlur={blurStyle} required />

            <div style={s.row}>
              <div style={{ flex: 1 }}>
                <label style={s.label}>Password</label>
                <div style={{ position: 'relative' }}>
                  <input type={showPw ? 'text' : 'password'} value={form.password} onChange={update('password')} placeholder="Min 6 characters" required minLength={6} style={{ ...s.input, paddingRight: '44px' }} onFocus={focusStyle} onBlur={blurStyle} />
                  <button type="button" onClick={() => setShowPw(!showPw)} style={s.eyeBtn}>
                    {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
              <Field label="Confirm Password" type={showPw ? 'text' : 'password'} value={form.confirmPassword} onChange={update('confirmPassword')} placeholder="Repeat password" onFocus={focusStyle} onBlur={blurStyle} required />
            </div>

            <button type="submit" disabled={loading} style={s.btn}>
              {loading ? <Loader2 size={18} style={{ animation: 'spin 1s linear infinite' }} /> : 'Create Account'}
            </button>
          </form>

          <p style={s.switch}>
            Already have an account?{' '}
            <Link href="/login" style={s.link}>Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

function Field({ label, ...props }) {
  return (
    <div style={{ flex: 1 }}>
      <label style={s.label}>{label}</label>
      <input {...props} style={s.input} />
    </div>
  );
}

const s = {
  container: { display: 'flex', minHeight: '100vh', alignItems: 'center', justifyContent: 'center', position: 'relative', padding: '2rem 1rem' },
  bg: { position: 'fixed', inset: 0, zIndex: 0, pointerEvents: 'none' },
  orb1: { position: 'absolute', top: '-10%', right: '-10%', width: '500px', height: '500px', background: 'radial-gradient(circle, rgba(124,106,247,0.15) 0%, transparent 70%)', borderRadius: '50%' },
  orb2: { position: 'absolute', bottom: '-10%', left: '-10%', width: '400px', height: '400px', background: 'radial-gradient(circle, rgba(91,138,240,0.12) 0%, transparent 70%)', borderRadius: '50%' },
  grid: { position: 'absolute', inset: 0, backgroundImage: 'linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px)', backgroundSize: '50px 50px' },
  center: { width: '100%', maxWidth: '580px', position: 'relative', zIndex: 1 },
  logo: { display: 'flex', alignItems: 'center', gap: '10px', justifyContent: 'center', marginBottom: '2rem' },
  logoText: { fontSize: '1.4rem', fontWeight: '700', color: '#f0f0ff', letterSpacing: '-0.02em' },
  card: { background: '#16161f', border: '1px solid #2a2a3a', borderRadius: '20px', padding: '2.5rem' },
  header: { marginBottom: '2rem', textAlign: 'center' },
  title: { fontSize: '1.6rem', fontWeight: '700', color: '#f0f0ff', marginBottom: '6px', letterSpacing: '-0.02em' },
  sub: { color: '#9090b0', fontSize: '0.95rem' },
  form: { display: 'flex', flexDirection: 'column', gap: '1.25rem' },
  row: { display: 'flex', gap: '1rem', flexWrap: 'wrap' },
  label: { display: 'block', fontSize: '0.85rem', fontWeight: '500', color: '#9090b0', marginBottom: '6px' },
  input: { width: '100%', padding: '12px 14px', background: '#1a1a24', border: '1px solid #2a2a3a', borderRadius: '10px', color: '#f0f0ff', fontSize: '0.95rem', outline: 'none', transition: 'border-color 0.2s', fontFamily: 'Space Grotesk, sans-serif' },
  eyeBtn: { position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: '#9090b0', cursor: 'pointer', display: 'flex', alignItems: 'center' },
  btn: { width: '100%', padding: '13px', background: 'linear-gradient(135deg, #7c6af7, #5b8af0)', border: 'none', borderRadius: '10px', color: '#fff', fontSize: '1rem', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', fontFamily: 'Space Grotesk, sans-serif', marginTop: '4px' },
  switch: { textAlign: 'center', color: '#9090b0', fontSize: '0.9rem', marginTop: '1.5rem' },
  link: { color: '#7c6af7', fontWeight: '600' },
};
