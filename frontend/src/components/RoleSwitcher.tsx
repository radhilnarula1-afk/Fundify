'use client';

import React from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { Rocket, Briefcase } from 'lucide-react';

export const RoleSwitcher: React.FC = () => {
  const router = useRouter();
  const pathname = usePathname();

  const isFounder = pathname.startsWith('/founder');
  const isInvestor = pathname.startsWith('/investor');

  const switchToFounder = () => {
    localStorage.setItem('fundify_user_role', 'founder');
    window.dispatchEvent(new Event('storage'));
    router.push('/founder');
  };

  const switchToInvestor = () => {
    localStorage.setItem('fundify_user_role', 'investor');
    window.dispatchEvent(new Event('storage'));
    router.push('/investor');
  };

  return (
    <div className="inline-flex items-center p-1 bg-slate-100 dark:bg-ink-900 border border-slate-300 dark:border-slate-800 rounded-md font-mono">
      <button
        onClick={switchToFounder}
        className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-[11px] font-bold uppercase tracking-wider transition-all ${
          isFounder
            ? 'bg-slate-900 dark:bg-white text-white dark:text-ink-950 shadow'
            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
        }`}
      >
        <Rocket className="w-3.5 h-3.5" />
        Founder
      </button>
      <button
        onClick={switchToInvestor}
        className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-[11px] font-bold uppercase tracking-wider transition-all ${
          isInvestor
            ? 'bg-slate-900 dark:bg-white text-white dark:text-ink-950 shadow'
            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
        }`}
      >
        <Briefcase className="w-3.5 h-3.5" />
        Investor
      </button>
    </div>
  );
};
