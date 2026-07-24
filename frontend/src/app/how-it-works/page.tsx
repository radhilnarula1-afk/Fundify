'use client';

export const dynamic = 'force-dynamic';

import React from 'react';
import Link from 'next/link';
import { Rocket, Briefcase, CheckCircle2, ArrowRight, ShieldCheck, FileText, Search, MessageSquare, Sparkles, XCircle, BarChart3, TrendingUp, ShieldAlert, User, ExternalLink, Video } from 'lucide-react';
import { GaugeRing } from '@/components/GaugeRing';

export default function HowItWorksPage() {
  return (
    <div className="space-y-16 py-6">
      {/* Header Banner */}
      <section className="text-center max-w-3xl mx-auto space-y-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-slate-100 dark:bg-ink-900 border border-slate-300 dark:border-slate-800 text-slate-800 dark:text-slate-300 text-[11px] font-mono uppercase tracking-widest rounded">
          Fundify Operating Protocol
        </div>

        <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-slate-900 dark:text-white uppercase font-sans leading-[1.08]">
          How Fundify Operates
        </h1>

        <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 font-normal leading-relaxed">
          Fundify is an AI-powered venture capital operating system that removes cold outreach noise using targeted AI for pitch evaluation, thesis matching, competitor analysis, and data room due diligence.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
          <Link
            href="/founder/new"
            className="w-full sm:w-auto px-8 py-3 rounded bg-slate-900 dark:bg-white text-white dark:text-ink-950 font-extrabold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow hover:bg-slate-800 dark:hover:bg-ivory-100 font-mono"
          >
            <Rocket className="w-4 h-4" /> Register Your Startup
          </Link>
          <Link
            href="/investor"
            className="w-full sm:w-auto px-8 py-3 rounded bg-slate-100 dark:bg-ink-900 border border-slate-300 dark:border-slate-700 hover:border-slate-500 text-slate-900 dark:text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 font-mono"
          >
            <Briefcase className="w-4 h-4" /> Explore Deal Flow
          </Link>
        </div>
      </section>

      {/* SAMPLE STARTUP AUDIT SHOWCASE (Moved from Founder Studio) */}
      <section id="sample-demo" className="editorial-panel rounded-xl p-8 sm:p-10 space-y-8 border border-slate-200 dark:border-slate-800">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
          <div>
            <span className="px-2 py-0.5 rounded text-[10px] font-mono uppercase bg-slate-900 dark:bg-white text-white dark:text-ink-950 font-bold">
              Interactive Sample Audit Showcase
            </span>
            <h2 className="text-2xl font-black uppercase text-slate-900 dark:text-white tracking-tight mt-2">
              AetherHealth AI — Live Audit & Readiness Demo
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 font-mono">Autonomous clinical documentation & diagnostic copilot for ICU physicians</p>
          </div>
          <Link
            href="/founder/new"
            className="px-4 py-2.5 rounded bg-slate-900 dark:bg-white text-white dark:text-ink-950 font-bold text-xs uppercase tracking-wider font-mono shrink-0 shadow"
          >
            + Audit Your Startup Now
          </Link>
        </div>

        {/* Sample Metrics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="editorial-card p-6 rounded-xl space-y-4 flex flex-col items-center text-center justify-between border border-slate-200 dark:border-slate-800">
            <div className="w-full flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-2">
              <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-slate-600 dark:text-slate-400">Readiness Score</span>
              <span className="text-[10px] font-mono text-slate-500 dark:text-slate-500">Fundify AI</span>
            </div>

            <GaugeRing score={92} label="Readiness" size={150} strokeWidth={10} />

            <div className="w-full pt-2 border-t border-slate-200 dark:border-slate-800 space-y-2 font-mono text-xs">
              <div className="flex justify-between">
                <span className="text-slate-600 dark:text-slate-400 font-medium">Pitch Deck Signal</span>
                <span className="font-bold text-slate-900 dark:text-white">Verified (90%)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600 dark:text-slate-400 font-medium">Demo Video Signal</span>
                <span className="font-bold text-slate-900 dark:text-white">Verified (86%)</span>
              </div>
            </div>
          </div>

          <div className="md:col-span-2 editorial-card p-6 rounded-xl space-y-6 border border-slate-200 dark:border-slate-800">
            <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
              <ShieldCheck className="w-4 h-4 text-brand-blue" /> Verified Parameters & Traction
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 font-mono">
              <div className="bg-slate-50 dark:bg-ink-950 p-3.5 rounded border border-slate-200 dark:border-slate-800">
                <span className="text-[9px] text-slate-500 dark:text-slate-400 font-bold uppercase">Target Raise</span>
                <p className="text-lg font-black text-slate-900 dark:text-white mt-0.5">$2.50M</p>
              </div>
              <div className="bg-slate-50 dark:bg-ink-950 p-3.5 rounded border border-slate-200 dark:border-slate-800">
                <span className="text-[9px] text-slate-500 dark:text-slate-400 font-bold uppercase">Valuation Cap</span>
                <p className="text-lg font-black text-slate-900 dark:text-white mt-0.5">$12.0M</p>
              </div>
              <div className="bg-slate-50 dark:bg-ink-950 p-3.5 rounded border border-slate-200 dark:border-slate-800">
                <span className="text-[9px] text-slate-500 dark:text-slate-400 font-bold uppercase">Current ARR</span>
                <p className="text-lg font-black text-slate-900 dark:text-white mt-0.5">$42,000/mo</p>
              </div>
              <div className="bg-slate-50 dark:bg-ink-950 p-3.5 rounded border border-slate-200 dark:border-slate-800">
                <span className="text-[9px] text-slate-500 dark:text-slate-400 font-bold uppercase">Funding Stage</span>
                <p className="text-lg font-black text-slate-900 dark:text-white mt-0.5">SEED</p>
              </div>
            </div>

            {/* Competitor Sample Grid */}
            <div className="space-y-2">
              <h4 className="text-xs font-mono font-bold uppercase text-slate-600 dark:text-slate-400 flex items-center gap-1">
                <ShieldAlert className="w-3.5 h-3.5 text-amber-500" /> AI Competitor Threat Matrix
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 font-mono text-[11px]">
                <div className="bg-slate-50 dark:bg-ink-950 p-2.5 rounded border border-slate-200 dark:border-slate-800">
                  <span className="font-bold text-slate-900 dark:text-white block">Nuance DAX</span>
                  <span className="text-[9px] text-rose-500 font-bold uppercase">HIGH THREAT</span>
                </div>
                <div className="bg-slate-50 dark:bg-ink-950 p-2.5 rounded border border-slate-200 dark:border-slate-800">
                  <span className="font-bold text-slate-900 dark:text-white block">Abridge AI</span>
                  <span className="text-[9px] text-amber-500 font-bold uppercase">MEDIUM THREAT</span>
                </div>
                <div className="bg-slate-50 dark:bg-ink-950 p-2.5 rounded border border-slate-200 dark:border-slate-800">
                  <span className="font-bold text-slate-900 dark:text-white block">Suki.ai</span>
                  <span className="text-[9px] text-slate-400 font-bold uppercase">LOW THREAT</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Founder Operating Loop */}
      <section className="space-y-6">
        <div className="flex items-center gap-3 border-b border-slate-200 dark:border-slate-800 pb-3">
          <Rocket className="w-5 h-5 text-slate-900 dark:text-white" />
          <h2 className="text-xl font-bold uppercase tracking-tight text-slate-900 dark:text-white">
            1. The Founder Operating Loop: &quot;Get Ready & Raise&quot;
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 font-mono">
          <div className="editorial-card p-6 rounded-xl border border-slate-200 dark:border-slate-800 space-y-3">
            <div className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">STEP 01</div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white uppercase font-sans">Data Room Assembly</h3>
            <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-sans font-normal">
              Input company parameters, financials ($ ARR, raise target, valuation cap), problem/solution statements, pitch deck text, and demo video URLs.
            </p>
          </div>

          <div className="editorial-card p-6 rounded-xl border border-slate-200 dark:border-slate-800 space-y-3">
            <div className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">STEP 02</div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white uppercase font-sans">AI Pitch Audit</h3>
            <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-sans font-normal">
              Our AI engine audits deck signals, financial projections, team photos, competitor threats, and macro hiring signals to compute your 0–100% score.
            </p>
          </div>

          <div className="editorial-card p-6 rounded-xl border border-slate-200 dark:border-slate-800 space-y-3">
            <div className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">STEP 03</div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white uppercase font-sans">VC Publishing</h3>
            <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-sans font-normal">
              When ready, click Publish. Your verified startup profile becomes visible in the institutional deal flow marketplace to investors matching your thesis.
            </p>
          </div>

          <div className="editorial-card p-6 rounded-xl border border-slate-200 dark:border-slate-800 space-y-3">
            <div className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">STEP 04</div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white uppercase font-sans">Direct Intros</h3>
            <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-sans font-normal">
              Receive high-conviction match notifications and engage in direct encrypted deal room chats with interested venture capital partners.
            </p>
          </div>
        </div>
      </section>

      {/* Protocol Principles */}
      <section className="editorial-panel rounded-xl p-8 sm:p-10 space-y-6 border border-slate-200 dark:border-slate-800">
        <h2 className="text-2xl font-bold uppercase tracking-tight text-slate-900 dark:text-white border-b border-slate-200 dark:border-slate-800 pb-3">
          Our Operational Principles & Scope
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 font-sans">
          <div className="space-y-4">
            <h3 className="text-sm font-mono font-bold uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /> What Fundify IS
            </h3>
            <ul className="space-y-2.5 text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-medium">
              <li className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
                An institutional venture capital operating system for founders and investors.
              </li>
              <li className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
                A quantitative pitch deck readiness audit and data room analyzer.
              </li>
              <li className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
                A zero-trust data room due-diligence engine with exact document citations.
              </li>
            </ul>
          </div>

          <div className="space-y-4">
            <h3 className="text-sm font-mono font-bold uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-2">
              <XCircle className="w-4 h-4 text-rose-500" /> What Fundify IS NOT
            </h3>
            <ul className="space-y-2.5 text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-medium">
              <li className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-500 mt-1.5 shrink-0" />
                NOT a social network or general startup listing directory.
              </li>
              <li className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-500 mt-1.5 shrink-0" />
                NOT a generic AI chatbot bolted onto a marketplace.
              </li>
              <li className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-500 mt-1.5 shrink-0" />
                NOT cap table management or secondary market trading software.
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* CTA Footer Card */}
      <section className="editorial-card rounded-xl p-8 text-center space-y-4 border border-slate-200 dark:border-slate-800">
        <h2 className="text-2xl font-bold uppercase tracking-tight text-slate-900 dark:text-white">Ready to Operate at Institutional Speed?</h2>
        <p className="text-xs text-slate-600 dark:text-slate-400 max-w-xl mx-auto font-sans">
          Register your startup or discover high-signal deal flow today.
        </p>
        <div className="pt-2 flex justify-center gap-4 font-mono">
          <Link
            href="/founder/new"
            className="px-6 py-2.5 rounded bg-slate-900 dark:bg-white text-white dark:text-ink-950 font-bold text-xs uppercase tracking-wider shadow"
          >
            Register Your Startup Now
          </Link>
        </div>
      </section>
    </div>
  );
}
