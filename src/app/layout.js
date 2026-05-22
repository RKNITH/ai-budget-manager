import './globals.css';
import { Toaster } from 'react-hot-toast';

export const metadata = {
  title: 'AI Budget Tracker',
  description: 'Smart AI-powered personal finance tracker',
  icons: { icon: '/favicon.ico' },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        {children}
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: '#16161f',
              color: '#f0f0ff',
              border: '1px solid #2a2a3a',
              borderRadius: '12px',
              fontSize: '14px',
              fontFamily: 'Space Grotesk, sans-serif',
            },
            success: { iconTheme: { primary: '#22d3a0', secondary: '#16161f' } },
            error: { iconTheme: { primary: '#f05b7a', secondary: '#16161f' } },
          }}
        />
      </body>
    </html>
  );
}
