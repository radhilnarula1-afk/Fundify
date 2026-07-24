'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { api } from '@/lib/api';
import { StartupProfile } from '@fundify/shared';

/** Live featured deals pulled from the published marketplace (top by readiness). */
export const FeaturedDeals: React.FC = () => {
  const [startups, setStartups] = useState<StartupProfile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.startups
      .getAll({ publishedOnly: true })
      .then(list => {
        const ranked = [...list].sort((a, b) => (b.readinessScore ?? 0) - (a.readinessScore ?? 0));
        setStartups(ranked.slice(0, 2));
      })
      .catch(() => setStartups([]))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="py-10 text-center text-xs font-mono text-slate-500 uppercase font-bold">Loading verified deal flow…</div>;
  }

  if (startups.length === 0) {
    return (
      <div className="editorial-card rounded-xl p-8 border border-slate-200 dark:border-slate-800 text-center space-y-3">
        <p className="text-sm font-bold text-slate-900 dark:text-white uppercase">No published deals yet</p>
        <p className="text-xs text-slate-600 dark:text-slate-400 font-sans max-w-md mx-auto">
          Be the first — register your startup data room and publish it to the institutional marketplace.
        </p>
        <Link href="/founder/new" className="inline-flex items-center gap-1.5 text-xs font-mono font-bold uppercase tracking-wider text-slate-900 dark:text-white hover:underline">
          Register Startup <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {startups.map(s => (
        <div key={s.id} className="editorial-card rounded-xl p-6 space-y-4 border border-slate-200 dark:border-slate-800">
          <div className="flex items-start justify-between">
            <div>
              {typeof s.readinessScore === 'number' && (
                <span className="px-2 py-0.5 rounded text-[10px] font-mono uppercase bg-slate-900 dark:bg-ink-900 border border-slate-700 text-white">
                  {s.readinessScore}% Readiness Score
                </span>
              )}
              <h3 className="text-lg font-bold text-slate-900 dark:text-white uppercase tracking-tight mt-2">{s.companyName}</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-mono">
                {s.industry} • {s.fundingStage.replace('_', ' ')} • ${(s.amountRaising / 1e6).toFixed(1)}M Raise @ ${(s.valuationCap / 1e6).toFixed(0)}M Cap
              </p>
            </div>
            <span className="px-3 py-1 bg-slate-100 dark:bg-ink-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white font-mono text-xs font-bold rounded shrink-0">
              ${s.revenue.toLocaleString()}/mo
            </span>
          </div>
          <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-sans line-clamp-2">{s.tagline}</p>
          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">{s.geography}</span>
            <Link href={`/investor/startup/${s.id}`} className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white hover:text-slate-600 dark:hover:text-slate-300 flex items-center gap-1 font-mono">
              Inspect Deal Room <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        </div>
      ))}
    </div>
  );
};
