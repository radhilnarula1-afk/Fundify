import type { Metadata } from 'next';
import './globals.css';
import { AuthProvider } from '@/components/AuthProvider';
import { Navbar } from '@/components/Navbar';
import { ThemeProvider } from '@/components/ThemeProvider';
import { ToastProvider } from '@/components/Toast';

export const metadata: Metadata = {
  title: 'Fundify — AI Venture Capital Operating System',
  description: 'Fundify connects startup founders with venture investors using targeted AI for startup evaluation, due diligence, and deal flow discovery.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen flex flex-col font-sans">
        <AuthProvider>
          <ThemeProvider>
            <ToastProvider>
            <Navbar />
            <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
              {children}
            </main>
            <footer className="border-t border-slate-300 dark:border-slate-800/80 py-8 text-center text-xs text-slate-500 bg-slate-100 dark:bg-ink-950">
            <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4 font-mono">
              <p>© 2026 Fundify OS Inc. Institutional Operating Infrastructure.</p>
              <div className="flex gap-6">
                <a href="#" className="hover:text-slate-900 dark:hover:text-slate-300">Privacy Standard</a>
                <a href="#" className="hover:text-slate-900 dark:hover:text-slate-300">Security Architecture</a>
                <a href="#" className="hover:text-slate-900 dark:hover:text-slate-300">API Documentation</a>
              </div>
            </div>
          </footer>
            </ToastProvider>
        </ThemeProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
