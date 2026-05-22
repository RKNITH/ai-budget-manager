'use client';
import AuthGuard from '@/components/AuthGuard';
import Sidebar from '@/components/Sidebar';

export default function AppLayout({ children }) {
  return (
    <AuthGuard>
      <div style={{ display: 'flex', minHeight: '100vh', background: '#0a0a0f' }}>
        <Sidebar />
        <main style={{ flex: 1, overflow: 'auto', minWidth: 0 }}>
          {children}
        </main>
      </div>
      <style>{`
        @media (max-width: 768px) {
          main { padding-top: 60px; }
        }
      `}</style>
    </AuthGuard>
  );
}