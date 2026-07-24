'use client';

export const dynamic = 'force-dynamic';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { StartupProfile, InvestmentMemo, InvestorProfile } from '@fundify/shared';
import { InvestmentMemoModal } from '@/components/InvestmentMemoModal';
import { DueDiligenceModal } from '@/components/DueDiligenceModal';
import { ArrowLeft, MessageSquare, Search, ShieldCheck, User, Linkedin, ExternalLink, Video, FileText, Star } from 'lucide-react';
import { calculateClientMatchScore } from '@/lib/match';

export default function StartupDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [startup, setStartup] = useState<StartupProfile | null>(null);
  const [memo, setMemo] = useState<InvestmentMemo | null>(null);
  const [investor, setInvestor] = useState<InvestorProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isStarred, setIsStarred] = useState(false);

  // Modals
  const [memoOpen, setMemoOpen] = useState(false);
  const [ddOpen, setDdOpen] = useState(false);
  const [memoLoading, setMemoLoading] = useState(false);
  const [memoError, setMemoError] = useState<string | null>(null);

  useEffect(() => {
    async function loadDetail() {
      try {
        const [data, me, watchlist] = await Promise.all([
          api.startups.getById(id),
          api.investors.getMe().catch(() => null),
          api.investors.getWatchlist().catch(() => [] as string[])
        ]);
        setStartup(data);
        setInvestor(me);
        if (watchlist && Array.isArray(watchlist)) {
          setIsStarred(watchlist.includes(id));
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadDetail();
  }, [id]);

  const handleToggleStar = async () => {
    if (!startup) return;
    const prev = isStarred;
    setIsStarred(!prev);
    try {
      const res = await api.investors.toggleWatchlist(startup.id);
      setIsStarred(res.isWatchlisted);
    } catch (err) {
      console.error('Failed to toggle watchlist star:', err);
      setIsStarred(prev);
    }
  };

  // Generate AI memo on-demand when investor explicitly opens it
  const handleOpenMemo = async () => {
    setMemoOpen(true);
    if (!memo && startup && !memoLoading) {
      setMemoLoading(true);
      setMemoError(null);
      try {
        const generatedMemo = await api.ai.generateMemo(startup.id, investor?.id || 'investor-1');
        setMemo(generatedMemo);
      } catch (err: any) {
        console.error('Failed to generate memo:', err);
        setMemoError(err.message || 'Could not generate the investment memo. Please try again.');
      } finally {
        setMemoLoading(false);
      }
    }
  };

  if (loading) {
    return (
      <div className="py-20 text-center text-slate-600 dark:text-slate-400 font-mono text-xs uppercase font-bold">
        Loading deal room context...
      </div>
    );
  }

  if (!startup) {
    return <div className="py-12 text-center text-slate-600 dark:text-slate-400 font-mono text-xs uppercase font-bold">Startup not found.</div>;
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8 py-4">
      {/* Top Navigation */}
      <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
        <button onClick={() => router.back()} className="text-xs font-mono font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white flex items-center gap-1">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Deal Flow
        </button>

        <div className="flex items-center gap-3">
          <button
            onClick={handleToggleStar}
            className={`px-3 py-2 rounded border font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 transition-all ${
              isStarred
                ? 'bg-amber-500/10 text-amber-500 border-amber-500/30'
                : 'bg-slate-100 dark:bg-ink-900 border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-amber-400'
            }`}
          >
            <Star className={`w-3.5 h-3.5 ${isStarred ? 'fill-amber-500 text-amber-500' : ''}`} />
            {isStarred ? 'Starred' : 'Star Startup'}
          </button>
          <button
            onClick={handleOpenMemo}
            className="px-4 py-2 rounded bg-slate-100 dark:bg-ink-900 border border-slate-300 dark:border-slate-700 hover:border-slate-500 text-slate-900 dark:text-white font-bold text-xs uppercase tracking-wider flex items-center gap-2"
          >
            {memoLoading ? 'Generating...' : 'Inspect AI Memo'}
          </button>
          <button
            onClick={() => setDdOpen(true)}
            className="px-4 py-2 rounded bg-slate-100 dark:bg-ink-900 border border-slate-300 dark:border-slate-700 hover:border-slate-500 text-slate-900 dark:text-white font-bold text-xs uppercase tracking-wider flex items-center gap-2"
          >
            <Search className="w-3.5 h-3.5" /> Data Room Q&A
          </button>
          <button
            onClick={() => router.push(`/messages?recipientId=${encodeURIComponent(startup.ownerId || 'founder-1')}&startupId=${encodeURIComponent(startup.id)}&name=${encodeURIComponent(startup.companyName)}`)}
            className="px-4 py-2 rounded bg-slate-900 dark:bg-white text-white dark:text-ink-950 font-bold text-xs uppercase tracking-wider flex items-center gap-2 shadow hover:bg-slate-800 dark:hover:bg-ivory-100"
          >
            <MessageSquare className="w-3.5 h-3.5" /> Message Founder
          </button>
        </div>
      </div>

      {/* Main Header Banner */}
      <div className="editorial-card p-8 rounded-xl border border-slate-200 dark:border-slate-800 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              {typeof startup.readinessScore === 'number' && (
                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-slate-900 dark:bg-ink-950 text-white border border-slate-700">
                  {startup.readinessScore}% Readiness Score
                </span>
              )}
              {investor && (
                <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold border ${
                  calculateClientMatchScore(startup, investor) >= 80 
                    ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' 
                    : calculateClientMatchScore(startup, investor) >= 60 
                      ? 'bg-amber-500/10 text-amber-500 border-amber-500/20'
                      : 'bg-rose-500/10 text-rose-500 border-rose-500/20'
                }`}>
                  {calculateClientMatchScore(startup, investor)}% Thesis Match
                </span>
              )}
              {startup.verificationStatus === 'VERIFIED' && (
                <span className="text-xs font-mono text-slate-500 dark:text-slate-400 font-bold">• Verified Data Room</span>
              )}
            </div>
            <h1 className="text-3xl font-black uppercase text-slate-900 dark:text-white tracking-tight mt-2">{startup.companyName}</h1>
            <p className="text-sm text-slate-700 dark:text-slate-300 mt-1 font-medium">{startup.tagline}</p>
          </div>

          <div className="text-right font-mono">
            <span className="text-[10px] text-slate-500 dark:text-slate-400 uppercase font-bold block">Current ARR</span>
            <span className="text-2xl font-black text-slate-900 dark:text-white">${startup.revenue.toLocaleString()}/mo</span>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-slate-200 dark:border-slate-800 font-mono">
          <div className="bg-slate-50 dark:bg-ink-950 p-3 rounded border border-slate-200 dark:border-slate-800">
            <span className="text-[9px] text-slate-500 dark:text-slate-400 font-bold uppercase">Funding Stage</span>
            <p className="text-base font-bold text-slate-900 dark:text-white mt-0.5">{startup.fundingStage.replace('_', ' ')}</p>
          </div>
          <div className="bg-slate-50 dark:bg-ink-950 p-3 rounded border border-slate-200 dark:border-slate-800">
            <span className="text-[9px] text-slate-500 dark:text-slate-400 font-bold uppercase">Target Raise</span>
            <p className="text-base font-bold text-slate-900 dark:text-white mt-0.5">${(startup.amountRaising / 1e6).toFixed(2)}M</p>
          </div>
          <div className="bg-slate-50 dark:bg-ink-950 p-3 rounded border border-slate-200 dark:border-slate-800">
            <span className="text-[9px] text-slate-500 dark:text-slate-400 font-bold uppercase">Valuation Cap</span>
            <p className="text-base font-bold text-slate-900 dark:text-white mt-0.5">${(startup.valuationCap / 1e6).toFixed(1)}M</p>
          </div>
          <div className="bg-slate-50 dark:bg-ink-950 p-3 rounded border border-slate-200 dark:border-slate-800">
            <span className="text-[9px] text-slate-500 dark:text-slate-400 font-bold uppercase">Geography</span>
            <p className="text-base font-bold text-slate-900 dark:text-white mt-0.5">{startup.geography}</p>
          </div>
        </div>
      </div>

      {/* Verified Pitch & Demo Video Links */}
      <div className="editorial-card p-6 rounded-xl border border-slate-200 dark:border-slate-800 space-y-4">
        <h2 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-900 dark:text-white border-b border-slate-200 dark:border-slate-800 pb-2">
          Verified Pitch Deck & Product Demo Video
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 font-mono text-xs">
          {startup.pitchDeckUrl && (
            <a
              href={startup.pitchDeckUrl}
              target="_blank"
              rel="noreferrer"
              className="p-4 rounded bg-slate-50 dark:bg-ink-950 border border-slate-200 dark:border-slate-800 flex items-center justify-between hover:border-slate-400 text-slate-900 dark:text-white"
            >
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-brand-blue" />
                <span>Pitch Deck PDF Document</span>
              </div>
              <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
            </a>
          )}

          {startup.demoVideoUrl && (
            <a
              href={startup.demoVideoUrl}
              target="_blank"
              rel="noreferrer"
              className="p-4 rounded bg-slate-50 dark:bg-ink-950 border border-slate-200 dark:border-slate-800 flex items-center justify-between hover:border-slate-400 text-slate-900 dark:text-white"
            >
              <div className="flex items-center gap-2">
                <Video className="w-4 h-4 text-brand-blue" />
                <span>Product Demo Video</span>
              </div>
              <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
            </a>
          )}
        </div>
      </div>

      {/* Problem & Solution */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="editorial-panel p-6 rounded-xl border border-slate-200 dark:border-slate-800 space-y-3">
          <h2 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-900 dark:text-slate-200">Problem Statement</h2>
          <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-sans font-medium">{startup.problem}</p>
        </div>
        <div className="editorial-panel p-6 rounded-xl border border-slate-200 dark:border-slate-800 space-y-3">
          <h2 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-900 dark:text-slate-200">Solution Architecture</h2>
          <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-sans font-medium">{startup.solution}</p>
        </div>
      </div>

      {/* Executive Leadership Team with Photo Avatars */}
      <div className="editorial-card p-6 rounded-xl border border-slate-200 dark:border-slate-800 space-y-4">
        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
          <ShieldCheck className="w-4 h-4 text-brand-blue" /> Executive Leadership & Co-founders
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {(!startup.teamMembers || startup.teamMembers.length === 0) && (
            <p className="text-xs text-slate-500 dark:text-slate-400 font-sans">Leadership details not yet provided.</p>
          )}
          {startup.teamMembers?.map((m, idx) => (
            <div key={idx} className="bg-slate-50 dark:bg-ink-950 p-4 rounded-lg border border-slate-200 dark:border-slate-800 space-y-2 flex items-start gap-4">
              <div className="w-12 h-12 rounded-full bg-slate-200 dark:bg-ink-900 border border-slate-300 dark:border-slate-700 overflow-hidden flex items-center justify-center shrink-0">
                {m.avatarUrl ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img src={m.avatarUrl} alt={m.name} className="w-full h-full object-cover" />
                ) : (
                  <User className="w-6 h-6 text-slate-400" />
                )}
              </div>

              <div className="space-y-1 flex-1">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">{m.name}</h3>
                  {m.linkedinUrl && (
                    <a href={m.linkedinUrl} target="_blank" rel="noreferrer" className="text-slate-400 hover:text-brand-blue">
                      <Linkedin className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
                <p className="text-xs font-mono uppercase text-slate-600 dark:text-slate-400 font-semibold">{m.role}</p>
                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-sans mt-1">{m.bio}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Modals */}
      <InvestmentMemoModal memo={memo} isOpen={memoOpen} onClose={() => setMemoOpen(false)} isLoading={memoLoading} error={memoError} companyName={startup.companyName} />
      <DueDiligenceModal startupId={startup.id} companyName={startup.companyName} isOpen={ddOpen} onClose={() => setDdOpen(false)} />
    </div>
  );
}
