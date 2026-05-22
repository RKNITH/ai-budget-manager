'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import {
  LayoutDashboard, ArrowLeftRight, PieChart, Sparkles,
  User, LogOut, Wallet, ChevronRight, X, Menu
} from 'lucide-react';

const navItems = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/transactions', label: 'Transactions', icon: ArrowLeftRight },
  { href: '/budgets', label: 'Budgets', icon: PieChart },
  { href: '/ai-insights', label: 'AI Advisor', icon: Sparkles },
  { href: '/profile', label: 'Profile', icon: User },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const u = localStorage.getItem('user');
    if (u) setUser(JSON.parse(u));
  }, []);

  // Close sidebar on route change
  useEffect(() => { setOpen(false); }, [pathname]);

  const logout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    localStorage.removeItem('auth-token');
    localStorage.removeItem('user');
    toast.success('Logged out');
    router.push('/login');
  };

  const initials = user?.name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || 'U';

  return (
    <>
      <style>{`
        /* Hamburger: hidden on desktop, shown on mobile */
        .sb-hamburger {
          display: none;
          position: fixed;
          top: 12px;
          left: 12px;
          z-index: 400;
          width: 40px;
          height: 40px;
          background: #16161f;
          border: 1px solid #2a2a3a;
          border-radius: 10px;
          color: #f0f0ff;
          cursor: pointer;
          align-items: center;
          justify-content: center;
        }

        /* Overlay: hidden by default */
        .sb-overlay {
          display: none;
          position: fixed;
          inset: 0;
          background: rgba(0,0,0,0.65);
          z-index: 250;
          backdrop-filter: blur(4px);
        }

        /* Sidebar: sticky on desktop, fixed+hidden on mobile */
        .sb-aside {
          width: 240px;
          min-height: 100vh;
          background: #111118;
          border-right: 1px solid #1e1e2a;
          flex-shrink: 0;
          position: sticky;
          top: 0;
          height: 100vh;
          overflow: hidden;
          transition: transform 0.28s cubic-bezier(0.4,0,0.2,1);
          z-index: 300;
        }

        /* X close button: hidden on desktop */
        .sb-close {
          display: none;
          background: none;
          border: none;
          color: #9090b0;
          cursor: pointer;
          align-items: center;
          padding: 4px;
        }

        @media (max-width: 768px) {
          .sb-hamburger { display: flex !important; }
          .sb-close { display: flex !important; }
          .sb-aside {
            position: fixed !important;
            left: 0;
            top: 0;
            transform: translateX(-100%);
          }
          .sb-aside.sb-open {
            transform: translateX(0) !important;
          }
          .sb-overlay.sb-open {
            display: block !important;
          }
        }
      `}</style>

      {/* Hamburger button — always in DOM, CSS controls visibility */}
      <button
        className="sb-hamburger"
        onClick={() => setOpen(true)}
        aria-label="Open menu"
      >
        <Menu size={20} />
      </button>

      {/* Overlay */}
      <div
        className={`sb-overlay${open ? ' sb-open' : ''}`}
        onClick={() => setOpen(false)}
      />

      {/* Sidebar */}
      <aside className={`sb-aside${open ? ' sb-open' : ''}`}>
        <div style={{ display: 'flex', flexDirection: 'column', height: '100%', padding: '1.25rem 1rem' }}>

          {/* Logo */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '1.75rem', paddingBottom: '1.25rem', borderBottom: '1px solid #1e1e2a' }}>
            <div style={{ width: '36px', height: '36px', background: 'rgba(124,106,247,0.15)', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <Wallet size={20} color="#7c6af7" />
            </div>
            <span style={{ fontSize: '1.1rem', fontWeight: '700', color: '#f0f0ff', letterSpacing: '-0.02em', flex: 1 }}>FinanceAI</span>
            <button className="sb-close" onClick={() => setOpen(false)}>
              <X size={18} />
            </button>
          </div>

          {/* Nav */}
          <nav style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <p style={{ fontSize: '0.68rem', fontWeight: '600', color: '#5a5a7a', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '8px', paddingLeft: '10px' }}>Menu</p>
            {navItems.map(({ href, label, icon: Icon }) => {
              const active = pathname === href || pathname.startsWith(href + '/');
              return (
                <Link key={href} href={href}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '10px',
                    padding: '10px 12px', borderRadius: '10px',
                    color: active ? '#7c6af7' : '#9090b0',
                    fontSize: '0.9rem', fontWeight: active ? '600' : '500',
                    transition: 'all 0.15s', textDecoration: 'none',
                    background: active ? 'rgba(124,106,247,0.12)' : 'transparent',
                  }}>
                  <Icon size={18} />
                  <span style={{ flex: 1 }}>{label}</span>
                  {active && <ChevronRight size={14} />}
                </Link>
              );
            })}
          </nav>

          {/* User */}
          <div style={{ borderTop: '1px solid #1e1e2a', paddingTop: '1rem', marginTop: '1rem', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '10px', borderRadius: '10px', background: '#16161f' }}>
              <div style={{ width: '34px', height: '34px', borderRadius: '10px', background: 'linear-gradient(135deg, #7c6af7, #5b8af0)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.78rem', fontWeight: '700', color: '#fff', flexShrink: 0 }}>
                {initials}
              </div>
              <div style={{ overflow: 'hidden' }}>
                <p style={{ fontSize: '0.82rem', fontWeight: '600', color: '#f0f0ff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user?.name || 'User'}</p>
                <p style={{ fontSize: '0.7rem', color: '#9090b0', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user?.email || ''}</p>
              </div>
            </div>
            <button onClick={logout} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '9px 12px', border: 'none', background: 'rgba(240,91,122,0.08)', borderRadius: '10px', color: '#f05b7a', cursor: 'pointer', fontSize: '0.875rem', fontWeight: '500', fontFamily: 'Space Grotesk, sans-serif', width: '100%', transition: 'background 0.15s' }}>
              <LogOut size={15} />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}