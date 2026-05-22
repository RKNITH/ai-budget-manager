'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { Wallet, Eye, EyeOff, Loader2, Sparkles, TrendingUp, Shield } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
        credentials: 'include',
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      localStorage.setItem('auth-token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      toast.success(`Welcome back, ${data.user.name}!`);
      router.push('/dashboard');
    } catch (err) {
      toast.error(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.bg}>
        <div style={styles.bgOrb1} />
        <div style={styles.bgOrb2} />
        <div style={styles.bgGrid} />
      </div>

      <div style={styles.left}>
        <div style={styles.logo}>
          <Wallet size={32} color="#7c6af7" />
          <span style={styles.logoText}>FinanceAI</span>
        </div>
        <h1 style={styles.heroTitle}>
          Smart money<br />management with AI
        </h1>
        <p style={styles.heroSub}>Track spending, set budgets, and get personalized insights powered by Gemini AI</p>
        <div style={styles.features}>
          {[
            { icon: <Sparkles size={16} />, text: 'AI-powered spending insights' },
            { icon: <TrendingUp size={16} />, text: 'Real-time budget tracking' },
            { icon: <Shield size={16} />, text: 'Secure & private' },
          ].map((f, i) => (
            <div key={i} style={styles.featureItem}>
              <span style={styles.featureIcon}>{f.icon}</span>
              <span style={styles.featureText}>{f.text}</span>
            </div>
          ))}
        </div>
      </div>

      <div style={styles.right}>
        <div style={styles.card}>
          <div style={styles.cardHeader}>
            <h2 style={styles.cardTitle}>Welcome back</h2>
            <p style={styles.cardSub}>Sign in to your account</p>
          </div>

          <form onSubmit={handleSubmit} style={styles.form}>
            <div style={styles.field}>
              <label style={styles.label}>Email address</label>
              <input
                type="email" required
                value={form.email}
                onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
                placeholder="you@example.com"
                style={styles.input}
                onFocus={e => e.target.style.borderColor = '#7c6af7'}
                onBlur={e => e.target.style.borderColor = '#2a2a3a'}
              />
            </div>

            <div style={styles.field}>
              <label style={styles.label}>Password</label>
              <div style={styles.inputWrap}>
                <input
                  type={showPw ? 'text' : 'password'} required
                  value={form.password}
                  onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
                  placeholder="••••••••"
                  style={{ ...styles.input, paddingRight: '44px' }}
                  onFocus={e => e.target.style.borderColor = '#7c6af7'}
                  onBlur={e => e.target.style.borderColor = '#2a2a3a'}
                />
                <button type="button" onClick={() => setShowPw(!showPw)} style={styles.eyeBtn}>
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={loading} style={styles.btn}>
              {loading ? <Loader2 size={18} style={{ animation: 'spin 1s linear infinite' }} /> : 'Sign In'}
            </button>
          </form>

          <p style={styles.switchText}>
            Don't have an account?{' '}
            <Link href="/register" style={styles.link}>Create account</Link>
          </p>

          <div style={styles.demo}>
            <p style={{ color: '#5a5a7a', fontSize: '12px', marginBottom: '8px' }}>Demo credentials</p>
            <code style={{ color: '#9090b0', fontSize: '12px' }}>demo@example.com / demo123</code>
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: { display: 'flex', minHeight: '100vh', position: 'relative', overflow: 'hidden' },
  bg: { position: 'fixed', inset: 0, zIndex: 0, pointerEvents: 'none' },
  bgOrb1: { position: 'absolute', top: '-20%', left: '-10%', width: '600px', height: '600px', background: 'radial-gradient(circle, rgba(124,106,247,0.15) 0%, transparent 70%)', borderRadius: '50%' },
  bgOrb2: { position: 'absolute', bottom: '-20%', right: '-10%', width: '500px', height: '500px', background: 'radial-gradient(circle, rgba(91,138,240,0.12) 0%, transparent 70%)', borderRadius: '50%' },
  bgGrid: { position: 'absolute', inset: 0, backgroundImage: 'linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px)', backgroundSize: '50px 50px' },
  left: { flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '3rem', position: 'relative', zIndex: 1 },
  logo: { display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '3rem' },
  logoText: { fontSize: '1.5rem', fontWeight: '700', color: '#f0f0ff', letterSpacing: '-0.02em' },
  heroTitle: { fontSize: 'clamp(2rem, 4vw, 3.5rem)', fontWeight: '700', lineHeight: '1.15', letterSpacing: '-0.03em', marginBottom: '1.25rem', color: '#f0f0ff' },
  heroSub: { fontSize: '1.1rem', color: '#9090b0', lineHeight: '1.6', marginBottom: '2.5rem', maxWidth: '400px' },
  features: { display: 'flex', flexDirection: 'column', gap: '1rem' },
  featureItem: { display: 'flex', alignItems: 'center', gap: '12px' },
  featureIcon: { width: '32px', height: '32px', borderRadius: '8px', background: 'rgba(124,106,247,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#7c6af7', flexShrink: 0 },
  featureText: { color: '#9090b0', fontSize: '0.95rem' },
  right: { width: '460px', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem', position: 'relative', zIndex: 1 },
  card: { width: '100%', background: '#16161f', border: '1px solid #2a2a3a', borderRadius: '20px', padding: '2.5rem' },
  cardHeader: { marginBottom: '2rem' },
  cardTitle: { fontSize: '1.75rem', fontWeight: '700', color: '#f0f0ff', marginBottom: '6px', letterSpacing: '-0.02em' },
  cardSub: { color: '#9090b0', fontSize: '0.95rem' },
  form: { display: 'flex', flexDirection: 'column', gap: '1.25rem', marginBottom: '1.5rem' },
  field: { display: 'flex', flexDirection: 'column', gap: '6px' },
  label: { fontSize: '0.85rem', fontWeight: '500', color: '#9090b0' },
  input: { width: '100%', padding: '12px 14px', background: '#1a1a24', border: '1px solid #2a2a3a', borderRadius: '10px', color: '#f0f0ff', fontSize: '0.95rem', outline: 'none', transition: 'border-color 0.2s', fontFamily: 'Space Grotesk, sans-serif' },
  inputWrap: { position: 'relative' },
  eyeBtn: { position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: '#9090b0', cursor: 'pointer', display: 'flex', alignItems: 'center' },
  btn: { width: '100%', padding: '13px', background: 'linear-gradient(135deg, #7c6af7, #5b8af0)', border: 'none', borderRadius: '10px', color: '#fff', fontSize: '1rem', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', fontFamily: 'Space Grotesk, sans-serif', transition: 'opacity 0.2s', marginTop: '4px' },
  switchText: { textAlign: 'center', color: '#9090b0', fontSize: '0.9rem', marginBottom: '1.5rem' },
  link: { color: '#7c6af7', fontWeight: '600' },
  demo: { borderTop: '1px solid #2a2a3a', paddingTop: '1.25rem', textAlign: 'center' },
};
