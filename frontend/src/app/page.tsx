import React from 'react';
import Link from 'next/link';
import { Rocket, ArrowRight, CheckCircle2, ShieldCheck } from 'lucide-react';
import { FeaturedDeals } from '@/components/FeaturedDeals';

export default function LandingPage() {
  return (
    <div className="space-y-20 py-8">
      {/* Editorial Zara-Style Hero Section */}
      <section className="text-center max-w-4xl mx-auto space-y-8 pt-6 pb-8">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-slate-100 dark:bg-ink-900 border border-slate-300 dark:border-slate-800 text-slate-800 dark:text-slate-300 text-[11px] font-mono uppercase tracking-widest rounded">
          Institutional Venture Capital Operating Protocol
        </div>

        <h1 className="text-4xl sm:text-7xl font-black tracking-tight text-slate-900 dark:text-white uppercase font-sans leading-[1.05]">
          Raise Capital Faster.<br />
          <span className="text-slate-600 dark:text-slate-400 font-serif italic text-3xl sm:text-5xl lowercase block mt-2">
            evaluate deal flow with institutional precision.
          </span>
        </h1>

        <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 max-w-2xl mx-auto font-normal leading-relaxed">
          Fundify replaces noisy cold outreach with verified pitch deck signal analysis, structured IC investment memos, and direct investor thesis matching.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
          <Link
            href="/founder"
            className="w-full sm:w-auto px-8 py-3.5 rounded bg-slate-900 dark:bg-white text-white dark:text-ink-950 font-extrabold text-xs uppercase tracking-wider flex items-center justify-center gap-2 hover:bg-slate-800 dark:hover:bg-ivory-100 transition-all shadow"
          >
            <Rocket className="w-4 h-4" />
            Enter Founder Studio
          </Link>
          <Link
            href="/investor"
            className="w-full sm:w-auto px-8 py-3.5 rounded bg-slate-100 dark:bg-ink-900 border border-slate-300 dark:border-slate-700 hover:border-slate-500 text-slate-900 dark:text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all"
          >
            Explore Deal Flow Marketplace
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Structured Credentials Bar */}
        <div className="pt-8 flex flex-wrap items-center justify-center gap-10 text-xs font-mono uppercase text-slate-600 dark:text-slate-400 border-t border-slate-200 dark:border-slate-800/80">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-slate-900 dark:text-white" />
            <span>0-100% Investment Readiness Audit</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-slate-900 dark:text-white" />
            <span>Structured IC Memos</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-slate-900 dark:text-white" />
            <span>Encrypted Data Room RAG</span>
          </div>
        </div>
      </section>

      {/* Platform Architecture */}
      <section className="editorial-panel rounded-xl p-8 sm:p-10 space-y-8 border border-slate-200 dark:border-slate-800">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
          <div>
            <span className="text-[10px] font-mono uppercase tracking-widest text-slate-500 dark:text-slate-400">Platform Standards</span>
            <h2 className="text-2xl font-bold uppercase text-slate-900 dark:text-white tracking-tight mt-1">Dual-Sided Enterprise Architecture</h2>
          </div>
          <div className="flex items-center gap-2 font-mono text-[11px] text-slate-600 dark:text-slate-400">
            <ShieldCheck className="w-4 h-4 text-brand-blue" /> Verified Data Room Protocol
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-slate-50 dark:bg-ink-950 p-6 rounded-lg border border-slate-200 dark:border-slate-800 space-y-3">
            <div className="text-xs font-mono font-bold text-slate-500 dark:text-slate-400 uppercase">01 / Founder Readiness</div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white uppercase">Data Room Audit</h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed font-sans">
              Scan pitch deck text, financial projections, and demo video signals. Uncover missing governance and financial requirements before investor meetings.
            </p>
          </div>

          <div className="bg-slate-50 dark:bg-ink-950 p-6 rounded-lg border border-slate-200 dark:border-slate-800 space-y-3">
            <div className="text-xs font-mono font-bold text-slate-500 dark:text-slate-400 uppercase">02 / Investor Discovery</div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white uppercase">Valuation & ARR Marketplace</h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed font-sans">
              Filter deal flow by maximum valuation caps, monthly ARR, stage, and geography. Direct weighted alignment scoring.
            </p>
          </div>

          <div className="bg-slate-50 dark:bg-ink-950 p-6 rounded-lg border border-slate-200 dark:border-slate-800 space-y-3">
            <div className="text-xs font-mono font-bold text-slate-500 dark:text-slate-400 uppercase">03 / Due Diligence</div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white uppercase">Zero-Trust Q&A</h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed font-sans">
              Interrogate startup pitch decks and compliance documents in natural language with exact verified citations and confidence scores.
            </p>
          </div>
        </div>
      </section>

      {/* Startup Discovery Grid */}
      <section className="space-y-6">
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
          <div>
            <h2 className="text-xl font-bold uppercase tracking-tight text-slate-900 dark:text-white">Verified Deal Flow Marketplace</h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">Startups with published readiness scores exceeding 80%</p>
          </div>
          <Link href="/investor" className="text-xs font-semibold uppercase tracking-wider text-slate-900 dark:text-white hover:underline flex items-center gap-1">
            Browse Marketplace <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <FeaturedDeals />
      </section>
    </div>
  );
}
