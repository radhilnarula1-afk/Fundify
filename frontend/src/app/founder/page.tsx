'use client';

export const dynamic = 'force-dynamic';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';
import { StartupProfile, MatchResult } from '@fundify/shared';
import { GaugeRing } from '@/components/GaugeRing';
import {
  LayoutDashboard,
  FileText,
  Users,
  BarChart3,
  Edit3,
  Plus,
  Globe,
  ShieldCheck,
  Video,
  ExternalLink,
  Linkedin,
  Briefcase,
  Sparkles,
  ChevronDown,
  Building2
} from 'lucide-react';
import { useToast } from '@/components/Toast';

export default function FounderDashboard() {
  const { showToast } = useToast();
  const [startup, setStartup] = useState<StartupProfile | null>(null);
  const [allStartups, setAllStartups] = useState<StartupProfile[]>([]);
  const [matches, setMatches] = useState<MatchResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [publishing, setPublishing] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'deck' | 'team' | 'ai-audit'>('overview');

  useEffect(() => {
    async function loadData() {
      try {
        const storedId = typeof window !== 'undefined' ? localStorage.getItem('myStartupId') : null;
        // Only the signed-in founder's own startups — never other founders' companies.
        const list = await api.startups.getAll({ publishedOnly: false, owned: true }).catch(() => []);

        const fullList = list || [];
        setAllStartups(fullList);

        let initial: StartupProfile | null = null;
        if (storedId) {
          initial = fullList.find(s => s.id === storedId) || null;
        }
        if (!initial) {
          initial = fullList[0] || null;
        }

        if (initial) {
          setStartup(initial);
          const matchData = await api.investors.getMatches(initial.id).catch(() => []);
          setMatches(matchData);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const handleSelectStartup = async (id: string) => {
    setLoading(true);
    try {
      if (typeof window !== 'undefined') {
        localStorage.setItem('myStartupId', id);
      }
      const selected = await api.startups.getById(id);
      if (selected) {
        setStartup(selected);
        const matchData = await api.investors.getMatches(selected.id).catch(() => []);
        setMatches(matchData);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleTogglePublish = async () => {
    if (!startup) return;
    setPublishing(true);
    try {
      const updated = await api.startups.publish(startup.id, !startup.isPublished);
      setStartup(updated);
      setAllStartups(allStartups.map(s => s.id === updated.id ? updated : s));
      showToast(updated.isPublished ? 'Published' : 'Unpublished');
    } catch (err) {
      console.error(err);
    } finally {
      setPublishing(false);
    }
  };

  if (loading) {
    return (
      <div className="py-20 text-center text-slate-600 dark:text-slate-400 font-mono text-xs uppercase font-bold">
        Loading Founder Dashboard & Data Room...
      </div>
    );
  }

  if (!startup) {
    return (
      <div className="max-w-2xl mx-auto py-16 px-6 text-center space-y-6 animate-fadeIn">
        <div className="w-16 h-16 mx-auto rounded-2xl bg-slate-900 dark:bg-white text-white dark:text-ink-950 flex items-center justify-center shadow-lg">
          <Building2 className="w-8 h-8" />
        </div>
        <h2 className="text-3xl font-black uppercase text-slate-900 dark:text-white tracking-tight">Register Your Startup</h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed font-sans max-w-md mx-auto">
          Welcome to Fundify! Create your pitch data room, upload your deck and product demo video, and get evaluated by the Fundify AI engine to instantly match with top VCs.
        </p>
        <div className="pt-4 font-mono text-xs">
          <Link
            href="/founder/new"
            className="inline-flex items-center gap-2 px-6 py-3 rounded bg-slate-900 dark:bg-white text-white dark:text-ink-950 font-bold uppercase tracking-wider shadow-lg hover:scale-105 transition-transform"
          >
            <Plus className="w-4 h-4" /> Register Startup Data Room
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header Banner with Startup Selector Dropdown */}
      <div className="editorial-panel p-6 rounded-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-4">
          {startup.logoUrl ? (
            <div className="w-14 h-14 rounded-xl bg-slate-200 dark:bg-ink-900 border border-slate-300 dark:border-slate-700 overflow-hidden flex items-center justify-center shrink-0 shadow">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={startup.logoUrl} alt={startup.companyName} className="w-full h-full object-cover" />
            </div>
          ) : (
            <div className="w-14 h-14 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-ink-950 font-black flex items-center justify-center shrink-0 shadow font-mono text-xl">
              {startup.companyName.charAt(0)}
            </div>
          )}

          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-3">
              {/* Active Startup Dropdown Selector */}
              {allStartups.length > 1 ? (
                <div className="relative">
                  <select
                    value={startup.id}
                    onChange={(e) => handleSelectStartup(e.target.value)}
                    className="appearance-none bg-slate-100 dark:bg-ink-900 border border-slate-300 dark:border-slate-700 rounded px-3 py-1 pr-8 text-lg font-black uppercase text-slate-900 dark:text-white cursor-pointer font-mono focus:outline-none"
                  >
                    {allStartups.map(s => (
                      <option key={s.id} value={s.id} className="bg-white dark:bg-ink-950 text-slate-900 dark:text-white">
                        {s.companyName}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="w-4 h-4 text-slate-500 absolute right-2 top-3 pointer-events-none" />
                </div>
              ) : (
                <h1 className="text-2xl sm:text-3xl font-black uppercase text-slate-900 dark:text-white tracking-tight">{startup.companyName}</h1>
              )}

              <span className={`px-2.5 py-0.5 rounded text-[10px] font-mono uppercase font-bold ${
                startup.isPublished ? 'bg-slate-900 dark:bg-white text-white dark:text-ink-950 border border-slate-700' : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-400 border border-slate-300 dark:border-slate-700'
              }`}>
                {startup.isPublished ? 'Published to VC Marketplace' : 'Draft (Private)'}
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 font-sans font-medium">{startup.tagline}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 font-mono text-xs">
          <Link
            href="/founder/new"
            className="px-3.5 py-2 rounded bg-slate-900 dark:bg-white text-white dark:text-ink-950 font-bold uppercase tracking-wider flex items-center gap-1.5 shadow"
          >
            <Plus className="w-3.5 h-3.5" /> Register New Startup
          </Link>

          <Link
            href="/founder/builder"
            className="px-3.5 py-2 rounded bg-slate-100 dark:bg-ink-900 border border-slate-300 dark:border-slate-700 hover:border-slate-500 font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-1.5"
          >
            <Edit3 className="w-3.5 h-3.5" /> Edit Data Room
          </Link>

          <button
            onClick={handleTogglePublish}
            disabled={publishing}
            className={`px-4 py-2 rounded font-bold uppercase tracking-wider transition-all ${
              startup.isPublished
                ? 'bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-300 border border-slate-300 dark:border-slate-700'
                : 'bg-slate-900 dark:bg-white text-white dark:text-ink-950 shadow'
            }`}
          >
            {startup.isPublished ? 'Unpublish' : 'Publish Startup'}
          </button>
        </div>
      </div>

      {/* FOUNDER SIDEBAR LAYOUT */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
        {/* SIDE TABS NAVIGATION BAR */}
        <aside className="editorial-card p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-3 font-mono text-xs">
          <div className="text-[10px] font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500 px-3 pb-2 border-b border-slate-200 dark:border-slate-800">
            Founder Navigation
          </div>

          <nav className="space-y-1">
            <button
              onClick={() => setActiveTab('overview')}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded font-bold uppercase text-left transition-all ${
                activeTab === 'overview'
                  ? 'bg-slate-900 dark:bg-white text-white dark:text-ink-950 shadow'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-ink-900 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <LayoutDashboard className="w-4 h-4" /> Dashboard Overview
            </button>

            <button
              onClick={() => setActiveTab('deck')}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded font-bold uppercase text-left transition-all ${
                activeTab === 'deck'
                  ? 'bg-slate-900 dark:bg-white text-white dark:text-ink-950 shadow'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-ink-900 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <FileText className="w-4 h-4" /> Pitch Deck & Data Room
            </button>

            <button
              onClick={() => setActiveTab('team')}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded font-bold uppercase text-left transition-all ${
                activeTab === 'team'
                  ? 'bg-slate-900 dark:bg-white text-white dark:text-ink-950 shadow'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-ink-900 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Users className="w-4 h-4" /> Founding Team & Photos
            </button>

            <button
              onClick={() => setActiveTab('ai-audit')}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded font-bold uppercase text-left transition-all ${
                activeTab === 'ai-audit'
                  ? 'bg-slate-900 dark:bg-white text-white dark:text-ink-950 shadow'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-ink-900 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <BarChart3 className="w-4 h-4" /> AI Audit & Parameter Graphs
            </button>
          </nav>

          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2">
            <Link
              href="/founder/builder"
              className="w-full flex items-center gap-2 px-3 py-2 rounded bg-slate-100 dark:bg-ink-950 border border-slate-300 dark:border-slate-800 text-slate-800 dark:text-slate-200 font-bold uppercase hover:border-slate-500"
            >
              <Edit3 className="w-3.5 h-3.5" /> Edit Parameters
            </Link>
            <Link
              href="/founder/analysis"
              className="w-full flex items-center gap-2 px-3 py-2 rounded bg-slate-100 dark:bg-ink-950 border border-slate-300 dark:border-slate-800 text-slate-800 dark:text-slate-200 font-bold uppercase hover:border-slate-500"
            >
              <Sparkles className="w-3.5 h-3.5" /> Deep AI Report
            </Link>
          </div>
        </aside>

        {/* TAB MAIN CONTENT AREA */}
        <main className="lg:col-span-3 space-y-6">
          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-6 animate-fadeIn">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Readiness Gauge */}
                <div className="editorial-card p-6 rounded-xl flex flex-col items-center text-center justify-between border border-slate-200 dark:border-slate-800">
                  <div className="w-full flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-2">
                    <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-slate-600 dark:text-slate-400">Readiness Score</span>
                    <span className="text-[10px] font-mono text-slate-500">Fundify AI</span>
                  </div>

                  <GaugeRing score={startup.readinessScore ?? 0} label="Readiness" size={140} strokeWidth={10} />

                  <div className="w-full pt-2 border-t border-slate-200 dark:border-slate-800 space-y-1.5 font-mono text-xs">
                    <div className="flex justify-between">
                      <span className="text-slate-600 dark:text-slate-400 font-medium">Pitch Deck Signal</span>
                      <span className={`font-bold ${startup.pitchDeckUrl || startup.pitchDeckTextContent ? 'text-slate-900 dark:text-white' : 'text-slate-400'}`}>
                        {startup.pitchDeckUrl || startup.pitchDeckTextContent ? 'Attached' : 'Missing'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600 dark:text-slate-400 font-medium">Demo Video Signal</span>
                      <span className={`font-bold ${startup.demoVideoUrl ? 'text-slate-900 dark:text-white' : 'text-slate-400'}`}>
                        {startup.demoVideoUrl ? 'Attached' : 'Missing'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Operating & Financial Parameters */}
                <div className="md:col-span-2 editorial-card p-6 rounded-xl space-y-5 border border-slate-200 dark:border-slate-800">
                  <h2 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-2.5">
                    <ShieldCheck className="w-4 h-4 text-brand-blue" /> Financial & Operating Metrics
                  </h2>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono">
                    <div className="bg-slate-50 dark:bg-ink-950 p-3 rounded border border-slate-200 dark:border-slate-800">
                      <span className="text-[9px] text-slate-500 dark:text-slate-400 font-bold uppercase">Target Raise</span>
                      <p className="text-lg font-black text-slate-900 dark:text-white mt-0.5">${(startup.amountRaising / 1e6).toFixed(2)}M</p>
                    </div>
                    <div className="bg-slate-50 dark:bg-ink-950 p-3 rounded border border-slate-200 dark:border-slate-800">
                      <span className="text-[9px] text-slate-500 dark:text-slate-400 font-bold uppercase">Valuation Cap</span>
                      <p className="text-lg font-black text-slate-900 dark:text-white mt-0.5">${(startup.valuationCap / 1e6).toFixed(1)}M</p>
                    </div>
                    <div className="bg-slate-50 dark:bg-ink-950 p-3 rounded border border-slate-200 dark:border-slate-800">
                      <span className="text-[9px] text-slate-500 dark:text-slate-400 font-bold uppercase">Monthly Revenue</span>
                      <p className="text-lg font-black text-slate-900 dark:text-white mt-0.5">${startup.revenue.toLocaleString()}</p>
                    </div>
                    <div className="bg-slate-50 dark:bg-ink-950 p-3 rounded border border-slate-200 dark:border-slate-800">
                      <span className="text-[9px] text-slate-500 dark:text-slate-400 font-bold uppercase">Funding Stage</span>
                      <p className="text-lg font-black text-slate-900 dark:text-white mt-0.5">{startup.fundingStage.replace('_', ' ')}</p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <h3 className="text-xs font-mono font-bold uppercase text-slate-600 dark:text-slate-400">Verified Data Room Attachments</h3>
                    <div className="flex flex-wrap gap-2.5 text-xs font-mono">
                      {startup.pitchDeckUrl && (
                        <a href={startup.pitchDeckUrl} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-slate-50 dark:bg-ink-950 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white">
                          <FileText className="w-3.5 h-3.5" /> Pitch Deck PDF <ExternalLink className="w-3 h-3 text-slate-400" />
                        </a>
                      )}
                      {startup.demoVideoUrl && (
                        <a href={startup.demoVideoUrl} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-slate-50 dark:bg-ink-950 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white">
                          <Video className="w-3.5 h-3.5" /> Demo Video <ExternalLink className="w-3 h-3 text-slate-400" />
                        </a>
                      )}
                      {startup.website && (
                        <a href={startup.website.startsWith('http') ? startup.website : `https://${startup.website}`} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-slate-50 dark:bg-ink-950 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white">
                          <Globe className="w-3.5 h-3.5" /> Website <ExternalLink className="w-3 h-3 text-slate-400" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Matched Institutional VCs */}
              {matches && matches.length > 0 && (
                <div className="editorial-card p-6 rounded-xl border border-slate-200 dark:border-slate-800 space-y-4">
                  <h2 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-2">
                    <Briefcase className="w-4 h-4 text-brand-blue" /> Matched Institutional Venture Partners ({matches.length})
                  </h2>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {matches.map(m => (
                      <div key={m.id} className="bg-slate-50 dark:bg-ink-950 p-4 rounded-lg border border-slate-200 dark:border-slate-800 space-y-2 flex flex-col justify-between">
                        <div>
                          <div className="flex items-center justify-between">
                            <h3 className="text-sm font-bold text-slate-900 dark:text-white">{m.investorName || 'Institutional Investor'}</h3>
                            <span className="px-2 py-0.5 rounded bg-slate-900 dark:bg-white text-white dark:text-ink-950 font-mono text-[10px] font-bold">
                              {m.score}% Match
                            </span>
                          </div>
                          <p className="text-xs text-slate-700 dark:text-slate-300 font-sans mt-2 line-clamp-2">{m.explanation}</p>
                        </div>

                        <Link
                          href={`/messages?recipientId=${m.investorId}`}
                          className="mt-3 w-full py-1.5 rounded bg-slate-900 dark:bg-white text-white dark:text-ink-950 font-mono text-xs font-bold uppercase tracking-wider text-center flex items-center justify-center gap-1.5 shadow"
                        >
                          Message Partner
                        </Link>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: PITCH DECK & DATA ROOM */}
          {activeTab === 'deck' && (
            <div className="space-y-6 animate-fadeIn">
              <div className="editorial-card p-6 rounded-xl border border-slate-200 dark:border-slate-800 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
                  <h2 className="text-sm font-mono font-bold uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-2">
                    <FileText className="w-4 h-4 text-brand-blue" /> Executive Pitch Deck Script & Transcript
                  </h2>
                  <Link href="/founder/builder" className="text-xs font-mono font-bold text-brand-blue hover:underline flex items-center gap-1">
                    <Edit3 className="w-3.5 h-3.5" /> Edit Pitch Script
                  </Link>
                </div>

                <div className="p-5 bg-slate-50 dark:bg-ink-950 rounded-lg border border-slate-200 dark:border-slate-800 text-xs font-mono text-slate-800 dark:text-slate-200 leading-relaxed whitespace-pre-wrap">
                  {startup.pitchDeckTextContent || 'No pitch deck script text submitted yet. Click Edit Data Room to upload or paste your pitch deck slides.'}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 font-mono text-xs">
                <div className="editorial-card p-5 rounded-xl border border-slate-200 dark:border-slate-800 space-y-3">
                  <h3 className="font-bold uppercase text-slate-900 dark:text-white flex items-center gap-2">
                    <FileText className="w-4 h-4 text-brand-blue" /> Pitch Deck Document (.pdf)
                  </h3>
                  <p className="text-slate-600 dark:text-slate-400 font-sans text-xs">Full slide deck presentation for investor due diligence.</p>
                  {startup.pitchDeckUrl ? (
                    <a href={startup.pitchDeckUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 px-4 py-2 rounded bg-slate-900 dark:bg-white text-white dark:text-ink-950 font-bold uppercase shadow">
                      Download Deck PDF <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  ) : (
                    <p className="text-rose-500 font-bold">No PDF uploaded yet.</p>
                  )}
                </div>

                <div className="editorial-card p-5 rounded-xl border border-slate-200 dark:border-slate-800 space-y-3">
                  <h3 className="font-bold uppercase text-slate-900 dark:text-white flex items-center gap-2">
                    <Video className="w-4 h-4 text-brand-blue" /> Product Demo Video
                  </h3>
                  <p className="text-slate-600 dark:text-slate-400 font-sans text-xs">Recorded walkthrough of software product and live architecture.</p>
                  {startup.demoVideoUrl ? (
                    <a href={startup.demoVideoUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 px-4 py-2 rounded bg-slate-900 dark:bg-white text-white dark:text-ink-950 font-bold uppercase shadow">
                      Watch Product Demo <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  ) : (
                    <p className="text-rose-500 font-bold">No video link attached yet.</p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: TEAMMATES & PHOTO AVATARS */}
          {activeTab === 'team' && (
            <div className="space-y-6 animate-fadeIn">
              <div className="editorial-card p-6 rounded-xl border border-slate-200 dark:border-slate-800 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
                  <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-2">
                    <Users className="w-4 h-4 text-brand-blue" /> Executive Leadership & Founding Team
                  </h2>
                  <Link href="/founder/builder" className="text-xs font-mono font-bold text-brand-blue hover:underline flex items-center gap-1">
                    <Plus className="w-3.5 h-3.5" /> Add / Edit Teammates
                  </Link>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {startup.teamMembers?.map((m, idx) => (
                    <div key={idx} className="bg-slate-50 dark:bg-ink-950 p-5 rounded-lg border border-slate-200 dark:border-slate-800 space-y-3 flex items-start gap-4">
                      <div className="w-14 h-14 rounded-full bg-slate-200 dark:bg-ink-900 border border-slate-300 dark:border-slate-700 overflow-hidden flex items-center justify-center shrink-0 shadow">
                        {m.avatarUrl ? (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img src={m.avatarUrl} alt={m.name} className="w-full h-full object-cover" />
                        ) : (
                          <Users className="w-8 h-8 text-slate-400" />
                        )}
                      </div>

                      <div className="space-y-1 flex-1">
                        <div className="flex items-center justify-between">
                          <h3 className="text-base font-bold text-slate-900 dark:text-white">{m.name}</h3>
                          {m.linkedinUrl && (
                            <a href={m.linkedinUrl} target="_blank" rel="noreferrer" className="text-slate-400 hover:text-brand-blue">
                              <Linkedin className="w-4 h-4" />
                            </a>
                          )}
                        </div>
                        <p className="text-xs font-mono font-bold uppercase text-slate-600 dark:text-slate-400">{m.role}</p>
                        <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-sans mt-1.5">{m.bio}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: AI AUDIT & PARAMETER GRAPHS */}
          {activeTab === 'ai-audit' && (
            <div className="space-y-6 animate-fadeIn">
              <div className="editorial-card p-6 rounded-xl border border-slate-200 dark:border-slate-800 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
                  <h2 className="text-sm font-mono font-bold uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-2">
                    <BarChart3 className="w-4 h-4 text-brand-blue" /> Fundify AI Operational Audit & Threat Matrix
                  </h2>
                  <Link href="/founder/analysis" className="text-xs font-mono font-bold text-brand-blue hover:underline flex items-center gap-1">
                    Full Analysis Page →
                  </Link>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 font-mono text-xs">
                  <div className="p-4 bg-slate-50 dark:bg-ink-950 rounded border border-slate-200 dark:border-slate-800 space-y-2">
                    <span className="font-bold uppercase text-slate-500 dark:text-slate-400">Problem & Pain Impact</span>
                    <p className="text-slate-800 dark:text-slate-200 font-sans leading-relaxed">{startup.problem}</p>
                  </div>
                  <div className="p-4 bg-slate-50 dark:bg-ink-950 rounded border border-slate-200 dark:border-slate-800 space-y-2">
                    <span className="font-bold uppercase text-slate-500 dark:text-slate-400">Solution Architecture</span>
                    <p className="text-slate-800 dark:text-slate-200 font-sans leading-relaxed">{startup.solution}</p>
                  </div>
                </div>

                <div className="pt-2">
                  <Link
                    href="/founder/analysis"
                    className="w-full py-3 rounded bg-slate-900 dark:bg-white text-white dark:text-ink-950 font-mono text-xs font-bold uppercase tracking-wider text-center flex items-center justify-center gap-2 shadow"
                  >
                    View Interactive 6-Pillar Evaluation Graphs & Job Market Signals →
                  </Link>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
