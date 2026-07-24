'use client';

import Link from 'next/link';
import { Home, ArrowLeft } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="max-w-md text-center space-y-6">
        <div className="space-y-3">
          <h1 className="text-6xl font-black text-slate-900 dark:text-white">404</h1>
          <h2 className="text-xl font-bold uppercase text-slate-900 dark:text-white">Page Not Found</h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            The page you're looking for doesn't exist or has been moved.
          </p>
        </div>

        <div className="flex gap-3 justify-center">
          <Link
            href="/"
            className="px-4 py-2.5 rounded bg-slate-900 dark:bg-white text-white dark:text-ink-950 font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 hover:bg-slate-800 dark:hover:bg-ivory-100 transition-all"
          >
            <Home className="w-4 h-4" /> Go Home
          </Link>
          <button
            onClick={() => window.history.back()}
            className="px-4 py-2.5 rounded border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
          >
            <ArrowLeft className="w-4 h-4" /> Go Back
          </button>
        </div>
      </div>
    </div>
  );
}
